---
title: "Logging ve Hata Yönetimi"
order: 7
summary: "Structured logging, exception handler'lar ve production'da izlenebilirlik."
resources:
  - title: "structlog Docs"
    url: "https://www.structlog.org/en/stable/"
  - title: "FastAPI — Handling Errors"
    url: "https://fastapi.tiangolo.com/tutorial/handling-errors/"
---

# Logging ve Hata Yönetimi

Production'da `print` göremezsin, debugger bağlayamazsın. Tek gözün **loglar**. "Dün gece 03:14'te kullanıcı X'in yüklemesi neden patladı?" sorusuna log'lardan dakikalar içinde cevap bulabiliyorsan sistemin gözlemlenebilir demektir. Bu ders o gözü kuruyor — Modül 11'de (LLMOps) bunun üstüne tracing katmanı gelecek.

## print değil, structured log

`print("hata oldu")` üç şeyi kaybettirir: seviye (önem), bağlam (kim, ne, nerede) ve **makine okunabilirlik**. Structured logging her kaydı alan-değer çiftleri olarak üretir:

```bash
uv add structlog
```

```python
import structlog

structlog.configure(
    processors=[
        structlog.processors.add_log_level,
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.JSONRenderer(),        # production: JSON satırları
    ]
)
log = structlog.get_logger()

log.info("document_created", doc_id=42, user_id=7, size_kb=180)
```

```json
{"event": "document_created", "doc_id": 42, "user_id": 7, "size_kb": 180,
 "level": "info", "timestamp": "2026-07-16T21:40:11Z"}
```

Neden JSON? Log toplama sistemleri (CloudWatch, Loki...) bunu sorgulanabilir veriye çevirir: "user_id=7'nin son 1 saatteki error'ları" bir sorgudur artık, gözle arama değil. Geliştirmede `ConsoleRenderer()` kullan (renkli, insan-okur); ortama göre seç.

Seviyeleri anlamlı kullan: `debug` (geliştirme detayı) · `info` (olağan iş olayları) · `warning` (tuhaf ama idare edilir) · `error` (bir istek başarısız) · `critical` (sistem genelinde felaket). "Her şeyi info'ya bas" alarm kurulamayan gürültü üretir.

## Request ID: logları isteğe dikmek

Bir istek 5 log satırı üretir; aynı anda 100 istek akar. Hangi satır hangi isteğin? Çözüm: her isteğe kimlik ver, o isteğin **tüm** loglarına otomatik işle:

```python
import uuid
from fastapi import Request

@app.middleware("http")
async def request_context(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", uuid.uuid4().hex[:12])
    structlog.contextvars.bind_contextvars(
        request_id=request_id,
        path=request.url.path,
        method=request.method,
    )
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id     # istemciye de söyle
    structlog.contextvars.clear_contextvars()
    return response
```

`bind_contextvars` sonrası, o istek sırasında atılan **her** log satırı `request_id`'yi otomatik taşır — servis katmanındaki log bile. Kullanıcı "hata aldım" deyip request ID'sini verdiğinde, o isteğin bütün hikâyesini tek grep'le çıkarırsın. (Bu, Modül 11'deki distributed tracing'in embriyo hali.)

Auth dersinden sonra `user_id`'yi de context'e bağla — "bu kullanıcı neler yaşamış" sorusu da sorgulanabilir olsun.

## Global exception handler: hiçbir hata çıplak sızmasın

Yakalanmamış bir exception, kullanıcıya stack trace olarak dönebilir — hem çirkin hem **tehlikeli** (dosya yolları, SQL parçaları, iç yapı sızar). Son savunma hattı:

```python
from fastapi.responses import JSONResponse

class AppError(Exception):
    """Uygulama hatalarının tabanı."""
    status_code = 400
    code = "APP_ERROR"

class QuotaExceededError(AppError):
    status_code = 409
    code = "QUOTA_EXCEEDED"

@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    log.warning("app_error", code=exc.code, detail=str(exc))
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": str(exc), "code": exc.code},
    )

@app.exception_handler(Exception)                     # bilinmeyen her şey
async def unhandled_handler(request: Request, exc: Exception):
    log.error("unhandled_exception", exc_info=exc)    # TAM traceback log'a
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "code": "INTERNAL"},
    )                                                  # kullanıcıya SADECE bu
```

İkili prensibi ezberle: **log'a her şey, kullanıcıya genel mesaj.** Bir de mimari ödül: service katmanı artık `QuotaExceededError` fırlatır ve işi biter — router'lardaki try/except'ler silinir, HTTP çevirisini handler tek yerden yapar. (Önceki dersteki try/except'li router'ını şimdi sadeleştirebilirsin.)

## Ne loglanmaz

Şifre, token, API anahtarı, kişisel veri (email yerine user_id kullan) **asla** loglanmaz. Loglar; yedeklenen, üçüncü taraf sistemlere kopyalanan, gevşek erişimli dosyalardır — içine sızan secret, sızmış secret'tır (Modül 00'daki Git kuralının log versiyonu). LLM uygulamalarında prompt/cevap loglamak da aynı hassasiyetle düşünülür: Modül 10 ve 11'in konusu.

## Alıştırmalar

1. structlog + request ID middleware'ini doc-api'ye kur; bir isteğin router→service→repo boyunca ürettiği satırların aynı `request_id`'yi taşıdığını gör.
2. `AppError` hiyerarşisini kur, global handler'ları ekle; router'lardaki try/except'leri temizle. Bilinmeyen hata için: bir endpoint'e bilerek `1/0` koy, kullanıcının genel mesaj aldığını ama log'da tam traceback olduğunu doğrula.
3. Log dosyasını `jq` ile sorgula: `cat app.log | jq 'select(.level=="error")'` — JSON logların gücünü hisset.
4. Modül projesine hazırlık: tüm endpoint'lerini gözden geçir — hangi iş olayları info'yu hak ediyor? "Ne olursa gece uyandırılmak isterdim?" listesi çıkar (bunlar error/critical'ların adayları).
