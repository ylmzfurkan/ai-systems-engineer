---
title: "FastAPI Temelleri"
order: 1
summary: "İlk endpoint'ler, otomatik dokümantasyon ve Pydantic entegrasyonu."
resources:
  - title: "FastAPI — First Steps"
    url: "https://fastapi.tiangolo.com/tutorial/first-steps/"
  - title: "FastAPI — Request Body"
    url: "https://fastapi.tiangolo.com/tutorial/body/"
---

# FastAPI Temelleri

FastAPI, Python'un modern web framework'ü — ve AI ekosisteminin fiili standardı: LLM servisleri, RAG API'leri, agent backend'leri çoğunlukla bununla yazılıyor. Modül 01'de öğrendiğin üç şeyin (typing, Pydantic, async) üstüne kurulu; o yatırımın karşılığını bu modülde alacaksın.

## Kurulum ve ilk uygulama

```bash
uv init --package doc-api && cd doc-api
uv add "fastapi[standard]"
```

```python
# src/doc_api/main.py
from fastapi import FastAPI

app = FastAPI(title="Document API")

@app.get("/")
def root():
    return {"status": "ok"}
```

```bash
uv run fastapi dev src/doc_api/main.py     # geliştirme sunucusu, hot-reload'lu
```

`http://localhost:8000` → JSON cevabın. Ama asıl sihir: `http://localhost:8000/docs` — FastAPI, kodundan **otomatik interaktif dokümantasyon** (OpenAPI/Swagger) üretti. Bu sayfa geliştirme boyunca test aracın olacak.

## Path ve query parametreleri

```python
@app.get("/documents/{doc_id}")                    # path parametresi
def get_document(doc_id: int):                     # tip yazdın → doğrulama bedava
    return {"doc_id": doc_id}

@app.get("/documents")
def list_documents(skip: int = 0, limit: int = 10, q: str | None = None):
    # URL: /documents?skip=20&limit=10&q=rag        # query parametreleri
    return {"skip": skip, "limit": limit, "q": q}
```

Tip işaretlerinin gücünü gör: `/documents/abc` istersen FastAPI **sen hiçbir şey yazmadan** 422 döner: "doc_id: value is not a valid integer". Modül 01'de "tipler dokümantasyon ve güvenliktir" demiştik — burada çalışır halde.

## Request body: Pydantic sahneye çıkıyor

```python
from pydantic import BaseModel, Field

class DocumentCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    content: str
    tags: list[str] = []

class DocumentOut(BaseModel):
    id: int
    title: str
    tags: list[str]

@app.post("/documents", response_model=DocumentOut, status_code=201)
def create_document(doc: DocumentCreate):
    # doc BURADA doğrulanmış, tipli bir nesne — ham JSON değil
    new_id = save_to_db(doc)                # şimdilik hayali
    return DocumentOut(id=new_id, title=doc.title, tags=doc.tags)
```

Akış şöyle: istemci JSON gönderir → Pydantic doğrular (hataları alan alan raporlayarak) → fonksiyonun eline **garantili** veri geçer. `response_model` ise çıkışı süzer: `DocumentOut`'ta olmayan alanlar (örn. içerideki `content` veya hassas bir alan) cevaba **sızamaz**. Giriş ve çıkış sözleşmeleri ayrı modeller — bunu alışkanlık yap.

## Async ne zaman?

```python
@app.get("/sync-endpoint")
def sync_handler():            # senkron: FastAPI bunu thread havuzunda çalıştırır
    ...

@app.get("/async-endpoint")
async def async_handler():     # asenkron: event loop'ta çalışır
    result = await some_async_io()
    return result
```

Kural (Modül 01 async dersinin devamı): endpoint'in içinde `await` edebileceğin I/O varsa (async DB sürücüsü, httpx, LLM SDK'sı) `async def` kullan. İçinde **bloklayan** çağrı varsa (senkron psycopg, time.sleep) `def` bırak — FastAPI onu ayrı thread'de çalıştırıp event loop'u korur. En kötü kombinasyon: `async def` içinde bloklayan çağrı — tüm sunucuyu dondurur.

## Proje düzeni (şimdiden doğru kur)

```
src/doc_api/
  main.py          # app oluşturma + router bağlama
  routers/
    documents.py   # doküman endpoint'leri
    users.py
  schemas.py       # Pydantic modelleri
  db.py            # bağlantı yönetimi
```

```python
# routers/documents.py
from fastapi import APIRouter

router = APIRouter(prefix="/documents", tags=["documents"])

@router.get("")
def list_documents(): ...

# main.py
from doc_api.routers import documents
app.include_router(documents.router)
```

`APIRouter`, endpoint'leri dosyalara bölmeni sağlar — her şeyi main.py'a yığmak, ilk hafta tatlı, ikinci hafta kabus.

## Alıştırmalar

1. `doc-api` projesini kur, `/docs` sayfasından bir POST isteği gönder; geçersiz body (boş title) ile 422 cevabının yapısını incele.
2. In-memory bir dict ile documents CRUD'unu tamamla: POST, GET (tek + liste, skip/limit'li), DELETE. Ayrı `DocumentCreate` / `DocumentOut` modelleri kullan.
3. `response_model` sızıntı testi: modele `secret: str` alanı ekle, `DocumentOut`'a ekleme — cevapta görünmediğini doğrula.
4. Bloklama deneyi: `async def` endpoint'ine `time.sleep(5)` koy, iki sekmede aynı anda çağır; sonra `asyncio.sleep(5)` ile tekrarla. Farkı journal'a yaz (Modül 01 async dersinin kanıtı).
