---
title: "Transactions ve Veri Bütünlüğü"
order: 5
summary: "ACID, BEGIN/COMMIT/ROLLBACK ve constraint'lerle bütünlüğü veritabanına taşımak."
resources:
  - title: "PostgreSQL — Transactions"
    url: "https://www.postgresql.org/docs/current/tutorial-transactions.html"
---

# Transactions ve Veri Bütünlüğü

Bir banka transferi iki işlemdir: birinden düş, diğerine ekle. İlki çalışıp ikincisi çökerse para buharlaşır. **Transaction**, "bu işlemler ya hep ya hiç" garantisidir — production sistemlerinin görünmez omurgası.

## BEGIN / COMMIT / ROLLBACK

```sql
CREATE TABLE accounts (
    id      SERIAL PRIMARY KEY,
    owner   TEXT NOT NULL,
    balance NUMERIC(12,2) NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts (owner, balance) VALUES ('Furkan', 1000), ('Ayşe', 500);

BEGIN;                                                    -- transaction başlat
UPDATE accounts SET balance = balance - 200 WHERE owner = 'Furkan';
UPDATE accounts SET balance = balance + 200 WHERE owner = 'Ayşe';
COMMIT;                                                   -- ikisini birden kalıcılaştır
```

Arada bir şey ters giderse:

```sql
BEGIN;
UPDATE accounts SET balance = balance - 200 WHERE owner = 'Furkan';
-- hata! ya da fikrini değiştirdin:
ROLLBACK;                    -- her şey geri alınır, transfer hiç yaşanmamış olur
```

`psql`'de her komut varsayılan olarak kendi mini transaction'ıdır (autocommit). `BEGIN` dediğin an kontrol sana geçer: `COMMIT`'e kadar hiçbir değişiklik kalıcı değildir ve **diğer bağlantılar bu değişiklikleri görmez**.

## ACID — dört garanti

- **Atomicity:** ya hepsi ya hiçbiri. Yarım transfer yok.
- **Consistency:** transaction, veritabanını bir geçerli durumdan diğerine taşır; constraint'ler asla çiğnenmiş halde kalmaz.
- **Isolation:** eşzamanlı transaction'lar birbirinin yarım işini görmez.
- **Durability:** `COMMIT` döndüyse veri, elektrik kesilse bile diskte güvendedir.

Isolation'ı test etmesi öğreticidir: iki terminalde iki `psql` aç. Birinde `BEGIN` + `UPDATE` yap ama commit'leme; diğerinden `SELECT` çek — eski değeri görürsün. Commit'leyince yenisi görünür.

## Constraint'ler: kuralları veritabanına göm

"Bakiye negatif olamaz" kuralını Python'da kontrol edebilirsin — ama koda erişen **her yol** (script, ikinci servis, elle SQL) o kontrolü atlayabilir. Veritabanı constraint'i atlatılamaz:

```sql
CHECK (balance >= 0)                          -- yukarıda tanımladık
UNIQUE (email)                                -- tekrarsızlık
NOT NULL                                      -- zorunlu alan
REFERENCES users(id)                          -- FK: sahipsiz kayıt yok
```

Dene:

```sql
BEGIN;
UPDATE accounts SET balance = balance - 5000 WHERE owner = 'Furkan';
-- ERROR: new row violates check constraint
ROLLBACK;
```

Constraint ihlali transaction'ı hata durumuna sokar; `ROLLBACK` ile temizlenir. Bu davranış Atomicity + Consistency'nin birlikte çalışmasıdır: transfer sorgularından biri patlarsa `COMMIT` mümkün olmaz, para kaybolamaz.

## Eşzamanlılık: kayıp güncelleme problemi

İki istek aynı anda "balance oku → 100 ekle → yaz" yaparsa biri diğerinin güncellemesini ezebilir (**lost update**). Çözümler:

```sql
-- 1. En iyi: okuma-yazmayı tek atomik ifadeye indir
UPDATE accounts SET balance = balance + 100 WHERE id = 1;

-- 2. Okumak zorundaysan satırı kilitle
BEGIN;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;   -- satır kilitlendi
-- hesap yap...
UPDATE accounts SET balance = ... WHERE id = 1;
COMMIT;                                                  -- kilit açıldı
```

`FOR UPDATE` kilidini alan transaction bitene kadar, aynı satırı kilitlemek isteyen diğer transaction **bekler**. Modül 03'te API'nin altında, Modül 08'de pipeline'larda bu desenler tekrar karşına çıkacak.

## Pratik kurallar

1. Birlikte anlamlı olan yazma işlemlerini tek transaction'a koy (sipariş + sipariş kalemleri).
2. Transaction'ı **kısa tut**: içinde API çağrısı, kullanıcı bekleme gibi yavaş işler yapma — kilitler başkalarını bekletir.
3. İş kuralı veriye aitse constraint yaz; kod kontrolü ek katmandır, yerine geçmez.

## Alıştırmalar

1. `accounts` tablosunu kur, başarılı bir transfer ve `ROLLBACK`'li bir yarım transfer dene.
2. İki terminal deneyi: isolation'ı yukarıda anlatıldığı gibi bizzat gözlemle; ikinci terminalde `FOR UPDATE` beklemesini de yaşat.
3. CHECK constraint ihlalinin transaction içinde ne yaptığını incele: ihlal sonrası `COMMIT` yazarsan ne oluyor? (Cevabı dene, journal'a yaz.)
4. Task manager'a bağla: "görevi tamamla + kullanıcının completed_count sayacını artır" işlemini tek transaction gerektiren bir senaryo olarak tasarla (sonraki derste Python'dan yazacaksın).
