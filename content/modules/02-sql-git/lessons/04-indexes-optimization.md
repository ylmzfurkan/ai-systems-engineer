---
title: "Index'ler ve Query Optimization"
order: 4
summary: "EXPLAIN ile sorgu planı okumak, index'in ne zaman işe yaradığını anlamak."
resources:
  - title: "Use The Index, Luke"
    url: "https://use-the-index-luke.com/"
  - title: "PostgreSQL — EXPLAIN"
    url: "https://www.postgresql.org/docs/current/using-explain.html"
---

# Index'ler ve Query Optimization

50 satırla her sorgu hızlıdır. 5 milyon satırda yanlış sorgu, API'ni saniyelerce kilitler. Bu ders sana iki alet veriyor: sorgunun **nasıl çalıştığını görmek** (EXPLAIN) ve **hızlandırmak** (index).

## Önce büyük veri

Küçük tabloda optimizasyon gözlemlenemez. Şişirelim:

```sql
INSERT INTO tasks (user_id, title, done)
SELECT 1 + (i % 2), 'Bulk görev ' || i, i % 4 = 0
FROM generate_series(1, 1000000) AS i;

ANALYZE tasks;    -- istatistikleri güncelle (planlayıcı bunlara bakar)
```

## EXPLAIN: sorgunun röntgeni

```sql
EXPLAIN ANALYZE SELECT * FROM tasks WHERE title = 'Bulk görev 500000';
```

Çıktıda göreceğin şey:

```
Seq Scan on tasks  (cost=... rows=1 ...) (actual time=... ms)
  Filter: (title = 'Bulk görev 500000')
  Rows Removed by Filter: 999999
Execution Time: ~80 ms
```

- **Seq Scan** = sequential scan: PostgreSQL **tüm tabloyu** baştan sona okudu. 1 satır bulmak için 999.999 satırı eledi.
- `EXPLAIN` planı gösterir, `EXPLAIN ANALYZE` sorguyu **gerçekten çalıştırıp** gerçek süreleri ekler.

## Index: kitabın dizini

Index, "bu değer hangi satırda?" sorusunu tüm kitabı okumadan cevaplayan sıralı bir yapıdır (B-tree). Kitabın arkasındaki dizinle aynı fikir:

```sql
CREATE INDEX idx_tasks_title ON tasks (title);

EXPLAIN ANALYZE SELECT * FROM tasks WHERE title = 'Bulk görev 500000';
```

```
Index Scan using idx_tasks_title on tasks (actual time=0.05 ms)
Execution Time: ~0.1 ms
```

80 ms → 0.1 ms. **800 kat.** Optimizasyonun en büyük silahı budur; algoritma zekası değil, doğru index.

## Index ne zaman KULLANILMAZ?

Index sihir değildir; planlayıcı bazen bilerek kullanmaz:

```sql
-- 1. Fonksiyon uygulanmış sütun: index sıralaması işe yaramaz
WHERE lower(title) = 'bulk görev 5'        -- idx_tasks_title KULLANILMAZ
-- çözüm: CREATE INDEX ... ON tasks (lower(title));  -- expression index

-- 2. Baş tarafı belirsiz LIKE
WHERE title LIKE '%görev 5'                -- kullanılmaz (dizinde 'ile biten' aranamaz)
WHERE title LIKE 'Bulk görev 5%'           -- kullanılır (baştan eşleşme)

-- 3. Satırların büyük kısmı zaten dönecekse
WHERE done = false                          -- %75'i false: hepsini okumak daha ucuz
```

Üçüncü madde önemli sezgi: index **az satır seçen** (selective) sorgularda parlar. "Tablonun yarısını getir" sorgusuna index fayda etmez.

## Bedeli: yazma maliyeti

Her `INSERT/UPDATE/DELETE`, tablodaki **her index'i** de güncellemek zorundadır. 8 index'li tabloya yazmak, 1 index'liden bariz yavaştır. Bu yüzden:

1. Index'i sorgu desenine göre ekle ("bu WHERE/JOIN sık çalışıyor ve yavaş").
2. `EXPLAIN ANALYZE` ile **önce/sonra ölç** — kanıtsız index ekleme.
3. FK sütunlarına genelde index koy (`tasks.user_id` gibi) — join'ler ve `ON DELETE CASCADE` bunlardan beslenir. PostgreSQL FK'ye otomatik index **koymaz**!

## Bileşik index ve sıralama

```sql
-- "kullanıcının bekleyen görevleri, en yeni önce" sorgusu için:
CREATE INDEX idx_tasks_user_pending
ON tasks (user_id, created_at DESC)
WHERE done = false;                -- partial index: sadece bekleyenleri kapsar
```

Bileşik index'te **sütun sırası kritiktir**: `(user_id, created_at)` index'i `WHERE user_id = 1` sorgusuna yarar ama tek başına `WHERE created_at > ...` sorgusuna yaramaz (telefon rehberi soyada göre sıralıdır; sadece ada göre arayamazsın).

## Alıştırmalar

1. Milyonluk tabloyu kur, index'siz/index'li aramayı `EXPLAIN ANALYZE` ile ölç; süreleri journal'a kaydet.
2. `user_id`'ye index ekle ve kullanıcı-başına-rapor join sorgunu önce/sonra ölç.
3. Kullanılmayan index deneyi: `done` sütununa index ekle, `WHERE done = false` planına bak — Seq Scan görürsen nedenini yaz.
4. `EXPLAIN (ANALYZE, BUFFERS)` çıktısındaki `Rows Removed by Filter` satırını bir sorgunda bul; bu sayının büyüklüğü neyin işareti?
