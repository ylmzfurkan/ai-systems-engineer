---
title: "REST API Tasarımı"
order: 2
summary: "Resource modelleme, HTTP metodları, status kodları ve API sözleşmesi."
resources:
  - title: "Zalando RESTful API Guidelines"
    url: "https://opensource.zalando.com/restful-api-guidelines/"
  - title: "MDN — HTTP response status codes"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status"
---

# REST API Tasarımı

Endpoint yazmayı öğrendin; şimdi **iyi** endpoint tasarlamayı öğreniyorsun. API bir sözleşmedir: frontend'in, mobil uygulamanın, başka ekiplerin ve yarın AI agent'larının konuşacağı dil. Kötü tasarlanmış API, her tüketicisine sonsuza dek vergi ödetir.

## Resource odaklı düşün

REST'in özü: URL'ler **isimleri** (resource), HTTP metodları **fiilleri** taşır.

```
❌ /getDocuments        /createDocument      /deleteDocumentById?id=3
✅ GET /documents       POST /documents      DELETE /documents/3
```

| Metod | Anlam | Örnek |
|-------|-------|-------|
| GET | oku (yan etkisiz) | `GET /documents/3` |
| POST | oluştur / işlem tetikle | `POST /documents` |
| PUT | tamamını değiştir | `PUT /documents/3` |
| PATCH | kısmen güncelle | `PATCH /documents/3` |
| DELETE | sil | `DELETE /documents/3` |

İç içe resource'lar sahipliği anlatır:

```
GET  /users/5/documents        # 5 numaralı kullanıcının dokümanları
POST /documents/3/share        # resource'a sığmayan eylem: alt-eylem endpoint'i
```

İki kritik özellik:

- **GET yan etkisizdir** (safe): asla veri değiştirmez. Tarayıcılar ve cache'ler buna güvenir.
- **PUT ve DELETE idempotent'tir**: aynı isteği 5 kez atmak, 1 kez atmakla aynı sonucu bırakır. Modül 08'deki pipeline idempotency'sinin HTTP karşılığı — retry mekanizmaları buna güvenir. POST idempotent **değildir** (5 kez atarsan 5 kayıt).

## Status kodları: doğru sinyal

```python
from fastapi import HTTPException

@app.get("/documents/{doc_id}", response_model=DocumentOut)
def get_document(doc_id: int):
    doc = db.find(doc_id)
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc
```

Ezber listesi — bunlar refleks olmalı:

| Kod | Anlam | Ne zaman |
|-----|-------|----------|
| 200 | OK | başarılı okuma/güncelleme |
| 201 | Created | POST ile oluşturma başarılı |
| 202 | Accepted | iş kabul edildi, arka planda sürüyor (AI işlerinde çok kullanacaksın) |
| 204 | No Content | başarılı ama gövde yok (DELETE sonrası) |
| 400 | Bad Request | anlamsız istek |
| 401 | Unauthorized | kimlik yok/geçersiz ("kimsin?") |
| 403 | Forbidden | kimlik var, izin yok ("sen yapamazsın") |
| 404 | Not Found | kaynak yok |
| 409 | Conflict | durum çakışması (aynı email'le ikinci kayıt) |
| 422 | Unprocessable | doğrulama hatası (FastAPI/Pydantic otomatik) |
| 429 | Too Many Requests | rate limit aşıldı |
| 500 | Internal Server Error | senin hatan — kullanıcıya asla detay sızdırma |

En sık karıştırılan: **401 vs 403**. 401 = giriş yapmamışsın/token geçersiz; 403 = giriş yaptın ama bu kaynak senin değil. Modül 02'deki quiz'de vardı; artık kod yazarken uygulayacaksın.

## Tutarlı hata gövdesi

Her hata aynı yapıda dönsün ki tüketici tek bir hata işleyici yazabilsin:

```json
{
  "detail": "Document not found",
  "code": "DOCUMENT_NOT_FOUND",
  "request_id": "a1b2c3"
}
```

`code` alanı makine-okur (frontend switch'ler), `detail` insan-okur. `request_id` loglarla eşleştirme için — logging dersinde bağlayacağız.

## Sayfalama, filtreleme, sıralama

Liste endpoint'i büyüyen veriyle başa çıkmalı (Modül 02'nin LIMIT/OFFSET'i):

```
GET /documents?skip=0&limit=20&tag=ai&sort=-created_at
```

```python
@app.get("/documents")
def list_documents(
    skip: int = 0,
    limit: int = Query(default=20, le=100),   # üst sınır koy! (le = <=)
    tag: str | None = None,
):
    items, total = repo.list(skip=skip, limit=limit, tag=tag)
    return {"items": items, "total": total, "skip": skip, "limit": limit}
```

`limit`'e üst sınır koymazsan biri `?limit=1000000` ile DB'ni süpürür. Cevaba `total` eklemek, frontend'in sayfa sayısını hesaplamasını sağlar.

## Versiyonlama

API'yi yayınladığın an sözleşme kilitlenir: alan silmek, tip değiştirmek, zorunlu alan eklemek **breaking change**'dir. Kırıcı değişiklik gerekiyorsa yeni versiyon aç (`/v1/documents` → `/v2/documents`), eskisini bir süre yaşat. En baştan `/v1` prefix'i ile başlamak ucuz sigortadır:

```python
app.include_router(documents.router, prefix="/v1")
```

## Alıştırmalar

1. Doc-api'nin tüm endpoint'lerini gözden geçir: metod, URL ve status kodları tabloya uyuyor mu? Uymayanları düzelt.
2. 404, 409 ve 422 senaryolarını `/docs` üzerinden bizzat üret; hata gövdelerini tutarlı yapıya kavuştur.
3. Sayfalama + tag filtresi + `total` alanını listeye ekle; `limit=100000` denemesinin 422 verdiğini doğrula.
4. Tasarım pratiği: "doküman paylaşma" özelliğini REST diliyle tasarla (URL + metod + status kodları + hata durumları) — kod yazmadan önce kâğıda. Bu alışkanlık Modül 13'ün temelidir.
