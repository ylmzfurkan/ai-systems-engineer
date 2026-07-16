---
title: "İlişkisel Model ve PostgreSQL Kurulumu"
order: 1
summary: "Tablolar, satırlar, primary/foreign key — ilişkisel düşünmenin temeli."
resources:
  - title: "PostgreSQL Tutorial"
    url: "https://www.postgresql.org/docs/current/tutorial.html"
  - title: "postgresqltutorial.com"
    url: "https://www.postgresqltutorial.com/"
---

# İlişkisel Model ve PostgreSQL Kurulumu

Kuracağın her AI sistemi bir yerde veri saklayacak — kullanıcılar, dokümanlar, embedding'ler, loglar. Endüstrinin varsayılan cevabı ilişkisel veritabanı ve onun açık kaynak kralı **PostgreSQL**. RAG modülünde vektörleri bile PostgreSQL'de (pgvector) saklayacaksın; buradaki temel, oranın önkoşulu.

## Bağlan

Modül 00'da Docker'da PostgreSQL başlatmıştın:

```bash
docker start postgres                        # durmuşsa başlat
docker exec -it postgres psql -U postgres    # psql: PostgreSQL'in terminal istemcisi
```

`psql` içinde işine yarayacak komutlar:

```
\l          -- veritabanlarını listele
\c mydb     -- veritabanına geç
\dt         -- tabloları listele
\d users    -- tablonun yapısını göster
\q          -- çık
```

## İlişkisel model: zihinsel çerçeve

Veri **tablolar** halinde durur. Tablo = satırlar (kayıtlar) + sütunlar (alanlar). Her tablonun tek bir kavramı temsil etmesi hedeflenir: `users` kullanıcıları, `tasks` görevleri.

```sql
CREATE DATABASE taskdb;
\c taskdb

CREATE TABLE users (
    id          SERIAL PRIMARY KEY,           -- otomatik artan benzersiz kimlik
    email       TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id),   -- foreign key
    title       TEXT NOT NULL,
    done        BOOLEAN NOT NULL DEFAULT false,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

İki kritik kavram:

- **Primary key (PK):** satırı benzersiz tanımlayan sütun. `SERIAL` (veya modern tercih `GENERATED ALWAYS AS IDENTITY`) otomatik numara üretir.
- **Foreign key (FK):** başka tablonun PK'sine işaret eder. `tasks.user_id REFERENCES users(id)` demek: "her görev, var olan bir kullanıcıya ait olmak **zorunda**". Olmayan kullanıcıya görev eklemeyi veritabanı reddeder — bütünlük kuralı kodda değil, veride yaşar.

## Veri tipleri

| Tip | Kullanım |
|-----|----------|
| `TEXT` | metin (uzunluk sınırı derdi yok, varsayılanın bu olsun) |
| `INTEGER`, `BIGINT` | tam sayılar |
| `NUMERIC(12,2)` | para gibi hassas ondalıklar (asla FLOAT ile para tutma!) |
| `BOOLEAN` | true/false |
| `TIMESTAMPTZ` | zaman damgası, **timezone'lu** (her zaman TZ'li kullan) |
| `JSONB` | esnek/şemasız veri (Modül 08'de derinleşeceğiz) |

## Neden tek dev tablo değil? Normalizasyon

Kötü tasarım — görevin içine kullanıcı bilgisini gömmek:

```
| task_title | user_email  | user_name |
| ders çalış | f@x.com     | Furkan    |
| kod yaz    | f@x.com     | Furkan    |
```

Sorunlar: Furkan email değiştirirse **bütün satırları** güncellemen gerekir; birinde unutursan veri çelişir; kullanıcı silinince görev satırlarında hayalet veri kalır. Buna **update anomaly** denir.

Normalizasyon çözümü: her gerçek dünya varlığı kendi tablosunda **bir kez** durur, diğerleri ona FK ile işaret eder. Pratik kural: **bir bilgiyi iki yerde yazıyorsan tasarım yanlıştır.**

## CRUD: dört temel işlem

```sql
-- Create
INSERT INTO users (email, name) VALUES ('f@x.com', 'Furkan') RETURNING id;
INSERT INTO tasks (user_id, title) VALUES (1, 'SQL dersini bitir');

-- Read
SELECT * FROM tasks;

-- Update
UPDATE tasks SET done = true WHERE id = 1;

-- Delete
DELETE FROM tasks WHERE id = 1;
```

**Hayati uyarı:** `UPDATE` ve `DELETE`'i `WHERE`'siz çalıştırırsan tablonun TAMAMINI etkiler. Alışkanlık edin: önce aynı `WHERE` ile `SELECT` çalıştır, kaç satır döndüğünü gör, sonra güncelle/sil.

## Alıştırmalar

1. `taskdb` veritabanını ve iki tabloyu kur; kendine bir kullanıcı, ona 5 görev ekle.
2. FK'yi test et: olmayan `user_id` (örn. 999) ile görev eklemeyi dene — hatayı oku ve journal'ına ne dediğini yaz.
3. `tags` tablosu tasarla ve `tasks`'e `tag_id` FK'si ekle (`ALTER TABLE tasks ADD COLUMN ...`). Bir görevi etiketle.
4. Kötü tasarım deneyi: tüm bilgileri tek tabloda tutan `bad_tasks` tablosu kur, aynı kullanıcıyla 3 görev ekle, sonra email değiştirmenin neden acı verdiğini bizzat gör.
