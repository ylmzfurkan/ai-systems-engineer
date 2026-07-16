---
title: "Joins: Tabloları Birleştirmek"
order: 3
summary: "INNER, LEFT join'ler ve çoktan-çoğa ilişkiler."
resources:
  - title: "PostgreSQL — Joins Between Tables"
    url: "https://www.postgresql.org/docs/current/tutorial-join.html"
---

# Joins: Tabloları Birleştirmek

Normalizasyon veriyi tablolara böldü; **join** onları sorgu anında tekrar birleştirir. "Görevleri sahiplerinin adıyla listele" sorusu ancak join ile cevaplanır. Join'i akıcı yazamayan kişi SQL biliyor sayılmaz — mülakatların da vazgeçilmezidir.

## INNER JOIN

```sql
SELECT t.title, u.name
FROM tasks t
JOIN users u ON u.id = t.user_id;      -- JOIN = INNER JOIN
```

Zihinsel model: iki tablonun satırlarını `ON` koşuluna göre eşleştirir; **yalnızca eşleşenler** sonuca girer. `t` ve `u` takma adlardır (alias) — çok tablolu sorgularda okunaklılığı bunlar sağlar.

## LEFT JOIN — "eşleşmese de getir"

```sql
-- Görevi olmayan kullanıcılar DAHİL, herkesi göster
SELECT u.name, t.title
FROM users u
LEFT JOIN tasks t ON t.user_id = u.id;
```

Sol tablonun (`users`) **tüm** satırları döner; eşleşmesi olmayanlarda sağ tarafın sütunları `NULL` olur. Bu NULL'lar bir hata değil, bilgidir: "bu kullanıcının görevi yok."

En klasik kullanım — "hiç X'i olmayanları bul":

```sql
SELECT u.name
FROM users u
LEFT JOIN tasks t ON t.user_id = u.id
WHERE t.id IS NULL;                    -- eşleşme olmayanlar = görevi olmayanlar
```

`RIGHT JOIN` aynısının aynadaki hali (sağ tablo korunur) — pratikte tabloların yerini değiştirip LEFT yazılır. `FULL OUTER JOIN` iki tarafı da korur; nadiren gerekir.

## JOIN + GROUP BY: raporların motoru

Önceki dersin `GROUP BY`'ı ile join birleşince gerçek raporlar çıkar:

```sql
-- Kullanıcı başına görev istatistiği (görevi olmayanlar 0 ile görünsün)
SELECT u.name,
       count(t.id)                      AS total,
       count(t.id) FILTER (WHERE t.done) AS completed
FROM users u
LEFT JOIN tasks t ON t.user_id = u.id
GROUP BY u.id, u.name
ORDER BY total DESC;
```

İnce nokta: `count(*)` yerine `count(t.id)` — LEFT JOIN'de eşleşmeyen satırda `t.id` NULL'dır ve `count(sütun)` NULL'ları saymaz. Görevi olmayan kullanıcı böylece 50 değil **0** alır.

## Çoktan-çoğa (many-to-many) ilişki

Bir görevin birden çok etiketi, bir etiketin birden çok görevi olabilir. Bu ilişki iki tabloya FK sığdırılarak çözülemez — arada **join tablosu** gerekir:

```sql
CREATE TABLE tags (
    id   SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE task_tags (
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tag_id  INTEGER NOT NULL REFERENCES tags(id)  ON DELETE CASCADE,
    PRIMARY KEY (task_id, tag_id)      -- aynı çift iki kez eklenemez
);
```

`ON DELETE CASCADE`: görev silinince etiket bağlantıları da otomatik silinir. İki FK'li, bileşik PK'li bu tablo deseni her yerde karşına çıkacak (kullanıcı-rol, öğrenci-ders, doküman-koleksiyon).

Üç tabloyu zincirleme join'lemek:

```sql
-- 'learning' etiketli görevler ve sahipleri
SELECT t.title, u.name
FROM tasks t
JOIN task_tags tt ON tt.task_id = t.id
JOIN tags g       ON g.id = tt.tag_id
JOIN users u      ON u.id = t.user_id
WHERE g.name = 'learning';
```

## Join yazarken düşünme sırası

1. **Hangi tablolar gerekli?** Sorudaki her isim bir tabloya işaret eder.
2. **Nasıl bağlanıyorlar?** FK zincirini takip et (`tasks.user_id → users.id`).
3. **Eşleşmeyenler önemli mi?** Evet → LEFT JOIN, hayır → INNER JOIN.
4. Önce join'i az sütunla çalıştır, doğru satırlar geldiğine emin ol, sonra aggregate ekle.

## Alıştırmalar

1. `tags` + `task_tags` tablolarını kur; 3 etiket oluştur, görevlerine dağıt.
2. Şu üç sorguyu yaz: (a) etiket başına görev sayısı, (b) hiç etiketi olmayan görevler, (c) 'learning' etiketli **tamamlanmamış** görevler sahip adıyla.
3. Deney: 2. kullanıcının tüm görevlerini sil, sonra kullanıcı-başına-görev raporunu hem `JOIN` hem `LEFT JOIN` ile çalıştır. Farkı journal'ına yaz — bu fark mülakat sorusudur.
4. `count(*)` vs `count(t.id)` farkını LEFT JOIN'li sorguda bizzat gözlemle.
