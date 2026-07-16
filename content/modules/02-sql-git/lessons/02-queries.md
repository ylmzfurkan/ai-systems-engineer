---
title: "Sorgular: SELECT, WHERE, GROUP BY"
order: 2
summary: "Veriyi süzme, sıralama ve özetleme — günlük SQL'in %80'i."
resources:
  - title: "SQLBolt (interaktif)"
    url: "https://sqlbolt.com/"
  - title: "PostgreSQL — Queries"
    url: "https://www.postgresql.org/docs/current/queries.html"
---

# Sorgular: SELECT, WHERE, GROUP BY

SQL'in günlük hayattaki %80'i veri okumaktır. Bu derste süzme, sıralama ve özetlemeyi öğreniyorsun — dashboard'lardaki her sayı böyle üretilir.

Önce oyun alanı — biraz sahte veri:

```sql
INSERT INTO tasks (user_id, title, done)
SELECT 1,
       'Görev ' || i,
       i % 3 = 0                        -- her 3. görev tamamlanmış
FROM generate_series(1, 50) AS i;
```

`generate_series` PostgreSQL'in sayı üreticisi — test verisi için birebir.

## SELECT ve WHERE

```sql
SELECT title, done FROM tasks;                    -- sadece istediğin sütunlar
SELECT * FROM tasks WHERE done = false;           -- süz
SELECT * FROM tasks WHERE id BETWEEN 10 AND 20;
SELECT * FROM tasks WHERE title LIKE 'Görev 1%';  -- % = herhangi bir şey
SELECT * FROM tasks WHERE title ILIKE '%görev%';  -- ILIKE: harf duyarsız
SELECT * FROM tasks WHERE id IN (1, 5, 9);
SELECT * FROM tasks WHERE done = false AND created_at > now() - interval '7 days';
```

Üretim kodunda `SELECT *` kullanma: ihtiyacın olan sütunları yaz. Hem netlik hem performans (özellikle geniş tablolar ve ileride embedding sütunlarında).

## Sıralama ve sayfalama

```sql
SELECT title, created_at
FROM tasks
ORDER BY created_at DESC       -- en yeni önce
LIMIT 10 OFFSET 20;            -- 3. sayfa (sayfa başı 10 kayıt)
```

Bu `LIMIT/OFFSET` deseni, API'lerdeki sayfalamanın (pagination) temelidir — Modül 03'te endpoint olarak yazacaksın.

## NULL: SQL'in tuzaklı değeri

`NULL` = "değer yok". Sıfır değil, boş string değil — **bilinmiyor**.

```sql
SELECT * FROM tasks WHERE tag_id = NULL;        -- YANLIŞ: hiçbir şey dönmez!
SELECT * FROM tasks WHERE tag_id IS NULL;       -- doğru
SELECT * FROM tasks WHERE tag_id IS NOT NULL;
```

`NULL = NULL` bile `true` değildir ("bilinmeyen, bilinmeyene eşit mi? — bilinmiyor"). Karşılaştırma `IS NULL / IS NOT NULL` ile yapılır. `COALESCE(tag_id, 0)` ise "NULL'sa şunu kullan" demektir.

## Aggregate: özetleme

```sql
SELECT count(*) FROM tasks;                          -- kaç görev?
SELECT count(*) FROM tasks WHERE done;               -- kaçı bitti?
SELECT min(created_at), max(created_at) FROM tasks;
SELECT round(avg(length(title)), 1) FROM tasks;      -- ortalama başlık uzunluğu
```

## GROUP BY: kırılımlı özet

"Kullanıcı başına görev sayısı" gibi sorular `GROUP BY` ile cevaplanır:

```sql
SELECT user_id,
       count(*)                       AS total,
       count(*) FILTER (WHERE done)   AS completed
FROM tasks
GROUP BY user_id;
```

Zihinsel model: `GROUP BY user_id` satırları kullanıcıya göre kümelere ayırır; aggregate fonksiyonlar her küme için **tek satır** üretir. Kural: `SELECT`'te ya aggregate ya da `GROUP BY`'da geçen sütun olabilir — başka bir şey isteyemezsin (veritabanı hangi satırınkini vereceğini bilemez).

`HAVING` = grupların `WHERE`'i:

```sql
-- 10'dan fazla görevi olan kullanıcılar
SELECT user_id, count(*) AS total
FROM tasks
GROUP BY user_id
HAVING count(*) > 10;
```

Sıra önemli: `WHERE` satırları gruplamadan **önce** süzer, `HAVING` grupları **sonra** süzer.

## Tarih kırılımı — rapor sorgularının klasiği

```sql
-- Günlük tamamlanan görev sayısı
SELECT date_trunc('day', created_at) AS gun,
       count(*) FILTER (WHERE done)  AS biten
FROM tasks
GROUP BY gun
ORDER BY gun;
```

Bu desen (zaman kırılımı + aggregate) her analitik dashboard'un iskeletidir.

## Alıştırmalar

1. SQLBolt'un ilk 12 dersini bitir (interaktif, ~1 saat).
2. `taskdb`'ye ikinci bir kullanıcı ve `generate_series` ile ona 30 görev ekle. Sonra yaz: kullanıcı başına toplam görev ve tamamlanma yüzdesi (`round(100.0 * count(*) FILTER (WHERE done) / count(*), 1)`).
3. NULL deneyi: `tag_id`'si NULL olan görevleri say; `= NULL` ile deneyip sonucun neden 0 olduğunu journal'ına yaz.
4. Haftalık trend sorgusu yaz (`date_trunc('week', ...)`) — Modül 02 projesindeki rapor komutunun temeli bu.
