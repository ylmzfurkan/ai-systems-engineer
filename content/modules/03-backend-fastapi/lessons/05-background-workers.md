---
title: "Background İşler ve Task Queue"
order: 5
summary: "Uzun süren işleri istekten ayırmak: BackgroundTasks'tan Redis kuyruğuna."
resources:
  - title: "FastAPI — Background Tasks"
    url: "https://fastapi.tiangolo.com/tutorial/background-tasks/"
  - title: "arq Docs"
    url: "https://arq-docs.helpmanual.io/"
---

# Background İşler ve Task Queue

Kullanıcı 50 sayfalık PDF yükledi; özet çıkarmak 40 saniye sürecek. İsteği 40 saniye bekletmek olmaz: bağlantılar kopar, timeout'lar patlar, kullanıcı gider. Çözüm: **işi istekten ayır**. Bu desen, AI backend'lerinin kalbidir — LLM işlerinin çoğu yavaştır.

## Seviye 1: FastAPI BackgroundTasks

```python
from fastapi import BackgroundTasks

def process_document(doc_id: int):
    text = extract_text(doc_id)         # yavaş iş
    summary = summarize(text)           # daha da yavaş
    repo.save_summary(doc_id, summary)

@router.post("/documents", status_code=201)
def create_document(doc: DocumentCreate, background: BackgroundTasks, ...):
    doc_id = svc.create(user, doc)
    background.add_task(process_document, doc_id)
    return {"id": doc_id, "processing": True}     # cevap HEMEN döner
```

Cevap gönderildikten **sonra** `process_document` çalışır. Kurulumsuz ve basit — ama sınırlarını bil:

- İş, **aynı süreçte** çalışır: sunucu yeniden başlarsa (deploy!) iş **kaybolur**.
- Retry yok, durum takibi yok, ağır işler API süreçlerinin kaynağını yer.

Kural: e-posta atmak gibi "kaybolsa da dünya yıkılmaz" işler için uygun. Kaybolmaması gereken işler için bir sonraki seviye gerekir.

## Seviye 2: Redis tabanlı gerçek kuyruk (arq)

Mimari değişiyor — iş, sürece değil **kuyruğa** yazılır:

```
API süreci  →  Redis (kuyruk)  →  Worker süreci (ayrı!)
"işi yaz,        "işler             "kuyruktan çek,
hemen dön"        burada bekler"     çalıştır, kaydet"
```

API ile worker **ayrı süreçlerdir**: API yeniden başlasa iş Redis'te güvende; worker çökse Redis'te bekler; yük artarsa worker sayısını artırırsın (API'ye dokunmadan). Modül 00'da kurduğun Redis nihayet sahnede.

```bash
uv add arq
```

```python
# worker.py
from arq import cron
from arq.connections import RedisSettings

async def process_document(ctx, doc_id: int):
    text = await extract_text(doc_id)
    summary = await summarize(text)
    await repo.save_summary(doc_id, summary)

class WorkerSettings:
    functions = [process_document]
    redis_settings = RedisSettings()          # localhost:6379
    max_tries = 3                             # başarısızsa 3 kez dene
```

```python
# API tarafı
from arq import create_pool

@router.post("/documents", status_code=202)          # 202: kabul edildi, işleniyor
async def create_document(doc: DocumentCreate, ...):
    doc_id = svc.create(user, doc, status="processing")
    redis = await create_pool(RedisSettings())
    await redis.enqueue_job("process_document", doc_id)
    return {"id": doc_id, "status": "processing"}
```

```bash
uv run arq worker.WorkerSettings      # worker'ı ayrı terminalde başlat
```

## Durum takibi: kullanıcı sonucu nasıl öğrenir?

İş asenkron olunca yeni bir soru doğar. En basit ve sağlam cevap: **durumu DB'de tut, istemci sorsun (polling).**

```python
# tablo: documents(id, ..., status, summary)
# status: processing → done | failed

@router.get("/documents/{doc_id}/status")
def get_status(doc_id: int, ...):
    doc = svc.get_owned(doc_id, user)                  # ownership kontrolü unutma!
    return {"status": doc.status, "summary": doc.summary}
```

Worker, iş bitince `status='done'` yazar; hata yakalarsa `status='failed'` + hata özeti. Frontend birkaç saniyede bir sorar. (Anlık bildirim isteyen senaryolar için WebSocket — sonraki ders.)

## İki mühendislik kuralı

1. **İşler idempotent olsun:** retry mekanizması aynı işi iki kez çalıştırabilir. `process_document` iki kez koşarsa iki özet satırı oluşmamalı (UPDATE ya da upsert kullan — Modül 02'deki `ON CONFLICT` bilgin).
2. **Hata stratejin bilinçli olsun:** hangi hatalar retry'a değer (ağ hatası → evet, geçersiz PDF → hayır)? `max_tries` sonrası iş nereye düşer, kullanıcı ne görür? "Sonsuza dek processing'de asılı kalan doküman", bu soruları sormamış sistemin işaretidir.

## Alıştırmalar

1. Doc-api'ye önce `BackgroundTasks` ile sahte işleme ekle (`asyncio.sleep(10)` + kelime sayısı hesabı); sunucuyu iş ortasında yeniden başlatıp işin kaybolduğunu bizzat gör.
2. Aynı işi arq'a taşı: enqueue → 202 → worker işler → status endpoint'i `done` döner. Uçtan uca akışı test et.
3. Dayanıklılık testi: worker kapalıyken 3 doküman yükle, sonra worker'ı başlat — kuyruktaki işlerin işlendiğini gözlemle. Journal'a yaz: bu, BackgroundTasks ile mümkün müydü?
4. `process_document`'e bilerek hata koy (`raise` ilk denemede, sonra başarı): `max_tries` retry davranışını logtan izle; `failed` durumunun API'den göründüğünü doğrula.
