---
title: "Dependency Injection ve Katmanlı Mimari"
order: 3
summary: "Depends ile bağımlılık yönetimi; router/service/repository katmanları."
resources:
  - title: "FastAPI — Dependencies"
    url: "https://fastapi.tiangolo.com/tutorial/dependencies/"
---

# Dependency Injection ve Katmanlı Mimari

Modül 01'de composition'ı öğrendin: "bağımlılığını dışarıdan al." FastAPI bu fikri framework seviyesine taşır: `Depends`. Bu ders, uygulamanın büyüdükçe çorbalaşmamasının reçetesi.

## Problem

Her endpoint'te aynı hazırlık kodu tekrarlanıyor: DB bağlantısı aç, kullanıcıyı doğrula, sayfalama parametrelerini oku... Kopyala-yapıştır çoğaldıkça değişiklik maliyeti patlar.

## Depends: FastAPI'nin DI mekanizması

```python
from fastapi import Depends
from psycopg_pool import ConnectionPool

pool = ConnectionPool(DATABASE_URL)          # uygulama boyu tek havuz

def get_db():
    with pool.connection() as conn:          # havuzdan ödünç al
        yield conn                           # endpoint'e ver
    # istek bitti → bağlantı havuza döner (yield sonrası = temizlik)

@app.get("/documents")
def list_documents(db = Depends(get_db)):
    return db.execute("SELECT id, title FROM documents").fetchall()
```

Zihinsel model: `Depends(get_db)` gördüğünde FastAPI, endpoint'i çağırmadan **önce** `get_db`'yi çalıştırır ve sonucunu parametre olarak enjekte eder. `yield`'li dependency'lerde `yield` sonrası kod, istek bittikten sonra çalışır — kaynak temizliğinin garantili yeri (Modül 01'deki context manager mantığı).

**Connection pool** neden? Her istekte TCP bağlantısı açmak pahalıdır. Havuz, hazır bağlantıları döndürür: production standardı budur.

## Dependency'ler zincirlenir

```python
def get_current_user(token: str = Depends(oauth2_scheme), db = Depends(get_db)) -> User:
    user = verify_token_and_load_user(token, db)     # detayı auth dersinde
    if user is None:
        raise HTTPException(401, "Invalid token")
    return user

def get_pagination(skip: int = 0, limit: int = Query(20, le=100)) -> tuple[int, int]:
    return skip, limit

@app.get("/documents")
def list_documents(
    user: User = Depends(get_current_user),          # kimlik
    db = Depends(get_db),                            # veritabanı
    page: tuple[int, int] = Depends(get_pagination), # sayfalama
):
    ...
```

`get_current_user` kendisi de `get_db`'ye bağımlı — FastAPI grafiği çözer, sırayla çalıştırır, aynı isteğin içinde aynı dependency'yi **bir kez** hesaplar (cache'ler). Endpoint imzası, endpoint'in tüm ihtiyaçlarının okunabilir listesine dönüşür.

## Katmanlı mimari: kim ne iş yapar

Kod büyüyünce tek dosyada route + iş kuralı + SQL karışır. Ayrım şöyle:

```
routers/      → HTTP dünyası: istek al, doğrula, cevap dön. İş kuralı YOK.
services/     → iş kuralları: "kota dolduysa yükleme reddedilir" burada yaşar.
repositories/ → veri erişimi: SQL burada yaşar. İş kuralı YOK.
```

```python
# repositories/documents.py — sadece SQL
class DocumentRepo:
    def __init__(self, db): self.db = db
    def count_for_user(self, user_id: int) -> int: ...
    def insert(self, user_id: int, doc: DocumentCreate) -> int: ...

# services/documents.py — sadece kural
class DocumentService:
    MAX_DOCS = 100
    def __init__(self, repo: DocumentRepo): self.repo = repo

    def create(self, user: User, doc: DocumentCreate) -> int:
        if self.repo.count_for_user(user.id) >= self.MAX_DOCS:
            raise QuotaExceededError(user.id)
        return self.repo.insert(user.id, doc)

# routers/documents.py — sadece HTTP
def get_doc_service(db = Depends(get_db)) -> DocumentService:
    return DocumentService(DocumentRepo(db))

@router.post("", status_code=201)
def create_document(
    doc: DocumentCreate,
    user: User = Depends(get_current_user),
    svc: DocumentService = Depends(get_doc_service),
):
    try:
        return {"id": svc.create(user, doc)}
    except QuotaExceededError:
        raise HTTPException(409, "Document quota exceeded")
```

Fazla katman gibi mi geldi? Ödülü testte:

## Test: dependency_overrides

```python
from fastapi.testclient import TestClient

def test_create_document_respects_quota():
    fake_user = User(id=1, email="t@x.com")
    app.dependency_overrides[get_current_user] = lambda: fake_user
    app.dependency_overrides[get_doc_service] = lambda: FakeQuotaFullService()

    client = TestClient(app)
    resp = client.post("/documents", json={"title": "a", "content": "b"})
    assert resp.status_code == 409
```

Gerçek DB yok, gerçek token yok — test milisaniyelerde ve deterministik. Modül 01'deki "test edilebilirlik iyi tasarımın yan ürünüdür" cümlesi, FastAPI'de `dependency_overrides` olarak vücut bulur.

## Alıştırmalar

1. Doc-api'yi katmanlara ayır: `DocumentRepo` (Modül 02'deki psycopg bilgin + connection pool), `DocumentService`, router. In-memory dict'ten gerçek PostgreSQL'e geç.
2. `get_pagination` dependency'sini yaz ve iki liste endpoint'inde paylaş.
3. Kota kuralını ekle (kullanıcı başına max 100 doküman) ve `dependency_overrides` ile hem dolu-kota hem normal durumu test et.
4. Journal'a kendi cümlelerinle yaz: `yield`'li dependency'de temizlik kodu ne zaman çalışır ve bu neden `try/finally`'den daha iyi bir yerdir?
