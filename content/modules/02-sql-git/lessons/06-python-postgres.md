---
title: "Python'dan PostgreSQL'e Bağlanmak"
order: 6
summary: "psycopg ile bağlantı, parametreli sorgular ve SQL injection'dan korunma."
resources:
  - title: "psycopg 3 Docs"
    url: "https://www.psycopg.org/psycopg3/docs/"
---

# Python'dan PostgreSQL'e Bağlanmak

SQL'i psql'de yazmayı öğrendin; şimdi onu uygulama koduna bağlıyoruz. Modern kütüphane **psycopg 3** — Modül 03'te FastAPI'nin altında da bu (ya da bunun üstüne kurulu araçlar) çalışacak.

```bash
uv add "psycopg[binary]"
```

## Bağlantı ve ilk sorgu

```python
import psycopg

# Bağlantı bilgisi koda gömülmez — ortam değişkeninden gelir (Modül 00)
# export DATABASE_URL="postgresql://postgres:devpass@localhost:5432/taskdb"
import os
DATABASE_URL = os.environ["DATABASE_URL"]

with psycopg.connect(DATABASE_URL) as conn:
    with conn.cursor() as cur:
        cur.execute("SELECT id, title, done FROM tasks LIMIT 5")
        for row in cur.fetchall():          # list[tuple]
            print(row)                       # (1, 'Görev 1', False)
```

- `with psycopg.connect(...)` — blok bitince bağlantı kapanır ve **transaction commit edilir** (hata olursa rollback). Modül 01'deki context manager bilgin burada meyve veriyor.
- `cursor` — sorguları çalıştıran nesne. `fetchall()` hepsini, `fetchone()` tek satırı getirir.

Satırları tuple yerine dict almak çok daha okunaklıdır:

```python
from psycopg.rows import dict_row

with psycopg.connect(DATABASE_URL, row_factory=dict_row) as conn:
    row = conn.execute("SELECT id, title FROM tasks LIMIT 1").fetchone()
    print(row["title"])
```

## Parametreli sorgu — pazarlıksız kural

Kullanıcıdan gelen değeri sorguya **asla** f-string ile ekleme:

```python
# ❌ FELAKET: SQL injection kapısı
title = input("Ara: ")
cur.execute(f"SELECT * FROM tasks WHERE title = '{title}'")

# Kullanıcı şunu yazarsa: ' OR '1'='1
# Sorgu şuna dönüşür: WHERE title = '' OR '1'='1'  → TÜM tablo döner.
# '; DROP TABLE tasks; -- yazarsa tablon gider.
```

```python
# ✅ DOĞRU: parametreli sorgu
cur.execute("SELECT * FROM tasks WHERE title = %s", (title,))
```

`%s` bir Python format'ı DEĞİLDİR — psycopg placeholder'ıdır. Değer, sorgu metninden **ayrı** gönderilir; veritabanı onu her zaman veri olarak işler, kod olarak asla. Kullanıcı ne yazarsa yazsın sorgunun yapısı değişemez. Modül 10'da göreceğin prompt injection, tam olarak bu ayrımın (kod/veri) LLM dünyasında yapılamamasıdır — SQL dünyası bu problemi parametreli sorguyla çözdü.

Birden çok parametre:

```python
cur.execute(
    "INSERT INTO tasks (user_id, title) VALUES (%s, %s) RETURNING id",
    (user_id, title),
)
new_id = cur.fetchone()[0]
```

## Transaction'lar Python'dan

```python
with psycopg.connect(DATABASE_URL) as conn:
    with conn.transaction():                 # BEGIN
        conn.execute(
            "UPDATE accounts SET balance = balance - %s WHERE owner = %s",
            (200, "Furkan"),
        )
        conn.execute(
            "UPDATE accounts SET balance = balance + %s WHERE owner = %s",
            (200, "Ayşe"),
        )
    # blok hatasız bitti → COMMIT; exception fırladıysa → ROLLBACK
```

`conn.transaction()` bloğu, önceki dersin BEGIN/COMMIT/ROLLBACK'inin Pythonic halidir: exception fırlarsa otomatik geri alınır. Try/except yazmana gerek kalmaz — hatayı yutmaz, sadece rollback'i garantiler.

## Repository deseni: SQL'i tek yerde topla

SQL sorgularını uygulamanın her yerine saçmak bakım kabusudur. Modül 01'deki `Storage` soyutlaman burada gerçek gücünü gösteriyor:

```python
class PostgresTaskStorage:
    def __init__(self, conninfo: str):
        self.conninfo = conninfo

    def add(self, user_id: int, title: str) -> int:
        with psycopg.connect(self.conninfo) as conn:
            row = conn.execute(
                "INSERT INTO tasks (user_id, title) VALUES (%s, %s) RETURNING id",
                (user_id, title),
            ).fetchone()
            return row[0]

    def pending(self, user_id: int) -> list[dict]:
        with psycopg.connect(self.conninfo, row_factory=dict_row) as conn:
            return conn.execute(
                "SELECT id, title, created_at FROM tasks"
                " WHERE user_id = %s AND NOT done ORDER BY created_at",
                (user_id,),
            ).fetchall()
```

Not: her metodda yeni bağlantı açmak öğrenme aşamasında sorun değil; production'da **connection pool** kullanılır (`psycopg_pool`) — Modül 03'te FastAPI ile birlikte kuracağız.

## Alıştırmalar

1. `PostgresTaskStorage`'ı yaz: `add`, `pending`, `complete`, `delete`. Task manager CLI'ını bu storage ile çalıştır.
2. Injection'ı bizzat dene (kendi lokal DB'nde): f-string'li arama fonksiyonu yaz, `' OR '1'='1` girdisiyle patlat; sonra parametreli sürümde aynı girdinin zararsız kaldığını gör. İkisinin çıktısını journal'a yapıştır.
3. Önceki dersin transfer senaryosunu `conn.transaction()` ile yaz; ikinci UPDATE'ten önce bilerek `raise ValueError()` koy ve bakiyelerin değişmediğini doğrula.
4. `pytest` ile storage testleri yaz — test başında tabloyu temizleyen bir fixture kur (`TRUNCATE tasks RESTART IDENTITY CASCADE`).
