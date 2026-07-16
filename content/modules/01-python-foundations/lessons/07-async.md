---
title: "Async Python: asyncio"
order: 7
summary: "async/await mantığını kavra — AI uygulamalarında eşzamanlı API çağrılarının temeli."
resources:
  - title: "Python Docs — asyncio"
    url: "https://docs.python.org/3/library/asyncio.html"
  - title: "FastAPI — Concurrency and async / await"
    url: "https://fastapi.tiangolo.com/async/"
---

# Async Python: asyncio

AI uygulamaları zamanının çoğunu **beklemekle** geçirir: LLM API'sinden cevap, veritabanından satır, diskten dosya. Async programlama, bu bekleme sürelerinde başka iş yapabilmeyi sağlar. FastAPI ve modern LLM SDK'ları async üzerine kurulu — bu ders roadmap'in en kritik kavramlarından.

## Problem: bloklanan kod

```python
import time

def fetch(name: str) -> str:
    time.sleep(2)            # API çağrısını temsil ediyor
    return f"{name} cevabı"

# 3 çağrı = 6 saniye. Her biri öncekinin bitmesini bekler.
for n in ["a", "b", "c"]:
    fetch(n)
```

CPU bu 6 saniyede hiçbir şey yapmıyor — sadece bekliyor. İsraf.

## Çözüm: async/await

```python
import asyncio

async def fetch(name: str) -> str:
    await asyncio.sleep(2)   # bekleme sırasında kontrolü bırak
    return f"{name} cevabı"

async def main():
    # Üçü AYNI ANDA bekler → toplam ~2 saniye
    results = await asyncio.gather(fetch("a"), fetch("b"), fetch("c"))
    print(results)

asyncio.run(main())
```

Zihinsel model:

- `async def` — fonksiyonu **coroutine** yapar: çağrılınca çalışmaz, "çalıştırılabilir tarif" döner.
- `await` — "bu iş bitene kadar bekle ama beklerken **event loop** başka coroutine çalıştırabilir."
- **Event loop** — tek thread üzerinde coroutine'ler arasında geçiş yapan orkestra şefi. Paralellik değil, **eşzamanlılık** (concurrency): aynı anda tek iş yapılır ama beklemeler örtüşür.

## Kurallar

1. `await` sadece `async def` içinde kullanılabilir.
2. Coroutine'i çağırmak yetmez, `await` etmelisin: `fetch("a")` hiçbir şey yapmaz, `await fetch("a")` çalıştırır.
3. Async fonksiyon içinde **bloklayan kod kullanma**: `time.sleep`, `requests.get` gibi senkron çağrılar tüm event loop'u dondurur. Async karşılıklarını kullan (`asyncio.sleep`, `httpx.AsyncClient`).

## Gerçekçi örnek: eşzamanlı HTTP çağrıları

```python
import asyncio
import httpx

async def fetch_page(client: httpx.AsyncClient, url: str) -> int:
    response = await client.get(url)
    return response.status_code

async def main():
    urls = ["https://example.com"] * 10
    async with httpx.AsyncClient() as client:
        tasks = [fetch_page(client, url) for url in urls]
        statuses = await asyncio.gather(*tasks)
    print(statuses)

asyncio.run(main())
```

`httpx`, `requests`'in async destekli modern karşılığı (`uv add httpx`).

## Hata yönetimi ve limitler

```python
# Hata olsa bile diğerleri devam etsin:
results = await asyncio.gather(*tasks, return_exceptions=True)

# Aynı anda en fazla 5 istek (rate limit'e saygı):
semaphore = asyncio.Semaphore(5)

async def limited_fetch(client, url):
    async with semaphore:
        return await client.get(url)

# Zaman aşımı:
result = await asyncio.wait_for(fetch("a"), timeout=10)
```

Bu üç desen (gather + exceptions, semaphore, timeout), LLM API'leriyle toplu iş yaparken standart araç setin olacak.

## Ne zaman async?

- **I/O-bound** (API, DB, dosya bekleme) → async parlar.
- **CPU-bound** (hesaplama, embedding üretme) → async **yardım etmez**; orada multiprocessing gerekir.

## Alıştırmalar

1. Senkron ve async sürümlerini yazıp süre ölç: 5 tane 1 saniyelik "API çağrısı" (sleep ile). `time.perf_counter()` ile farkı raporla.
2. `httpx` ile 10 gerçek URL'e eşzamanlı istek at; `Semaphore(3)` ile sınırla; hatalı URL'leri `return_exceptions=True` ile yakala ve raporla.
3. Journal'ına kendi cümlelerinle yaz: event loop nedir, `await` anında ne olur? (Anlatamıyorsan tekrar oku — bu kavram Modül 03'ün önkoşulu.)
