---
title: "Structured Outputs"
order: 2
summary: "LLM'den güvenilir JSON almak: şemalar, doğrulama, hata toleransı."
resources:
  - title: "Anthropic — Structured outputs"
    url: "https://docs.anthropic.com/en/docs/build-with-claude/structured-outputs"
---

# Structured Outputs

Serbest metin insanlara güzel, **kodlara zehirdir**. "Toplantı özetinden aksiyonları çıkar" dediğinde dönen paragrafı parse edemezsin; sana `list[ActionItem]` lazım. Bu ders LLM'i bir **fonksiyon** gibi kullanmayı öğretiyor: girdi metin, çıktı doğrulanmış veri yapısı. Modül projelerinin ilki (meeting assistant) tamamen bu derse dayanıyor.

## Saf yaklaşım ve neden yetmez

"JSON döndür" demek çoğu zaman çalışır — ta ki çalışmayana kadar: model başına "İşte istediğin JSON:" ekler, alan adını değiştirir, string yerine sayı döner. %95 başarı, günde 1000 istekte **50 patlama** demektir. Production'da "çoğu zaman" bir garanti değildir.

## Çözüm katman 1: Şemayı API'ye bildir

Modern API'lerde çıktı biçimini **JSON schema** ile sabitleyebilirsin — model, şemaya uyan çıktı üretmeye zorlanır:

```python
from pydantic import BaseModel

class ActionItem(BaseModel):
    description: str
    owner: str | None          # transkriptte söylenmediyse None
    due_date: str | None       # YYYY-MM-DD

class MeetingSummary(BaseModel):
    title: str
    decisions: list[str]
    action_items: list[ActionItem]

response = client.messages.create(
    model="claude-opus-4-8",
    max_tokens=2048,
    system="Toplantı transkriptinden karar ve aksiyonları çıkar.",
    messages=[{"role": "user", "content": f"<transcript>{transcript}</transcript>"}],
    output_config={
        "format": {
            "type": "json_schema",
            "schema": MeetingSummary.model_json_schema(),
        }
    },
)
```

Modül 01'deki Pydantic yatırımın tam burada birleşiyor: `model_json_schema()` Pydantic modelinden JSON şemasını üretir — tek kaynak-of-truth, iki dünyada (istek + doğrulama) kullanılır.

## Çözüm katman 2: Sınırda yine de doğrula

Şema kısıtı çok güçlü ama Modül 01'in kuralı değişmedi: **sınırdan geçen veri doğrulanır.** Çıktıyı Pydantic'ten geçir; artık elinde tipli, garanti bir nesne var:

```python
import json
from pydantic import ValidationError

def extract_summary(transcript: str) -> MeetingSummary:
    response = ...  # yukarıdaki çağrı
    raw = response.content[0].text
    try:
        return MeetingSummary.model_validate_json(raw)
    except ValidationError as e:
        raise ExtractionError(f"LLM çıktısı şemaya uymadı: {e}") from e

summary = extract_summary(transcript)
summary.action_items[0].owner        # str | None — IDE tamamlıyor, mypy denetliyor
```

Fonksiyonun imzasına bak: `str -> MeetingSummary`. LLM artık sisteminin içinde **tipli bir fonksiyon** — Modül 03'teki service katmanına, teste, her yere bu imzayla girer.

## Retry ve fallback: hatayı tasarla

Doğrulama patlarsa ne olacak? Production deseni — hatayı modele **geri besleyerek** tekrar dene:

```python
def extract_with_retry(transcript: str, max_attempts: int = 3) -> MeetingSummary:
    error_note = ""
    for attempt in range(max_attempts):
        raw = call_llm(transcript, extra=error_note)
        try:
            return MeetingSummary.model_validate_json(raw)
        except ValidationError as e:
            error_note = f"\nÖnceki çıktın şu hatayı verdi, düzelt: {e}"
    raise ExtractionError(f"{max_attempts} denemede geçerli çıktı alınamadı")
```

Üç kademeli düşün: (1) şema kısıtı hatayı **nadirleştirir**, (2) retry nadir olanı **kurtarır**, (3) exception kurtarılamayanı **görünür kılar** (Modül 03'ün global handler'ı, 'failed' durumu). Sessizce bozuk veri geçirmek asla seçenek değil.

## Şema tasarım incelikleri

- **Alan açıklamaları prompt'un parçasıdır:** `Field(description="Aksiyonun sahibi; transkriptte açıkça söylenmediyse null")` — model bu metni görür ve uyar. Şemayı da prompt gibi özenle yaz.
- **Enum kullan:** kategori/etiket alanlarında `Literal["billing", "technical", "account", "other"]` — model listenin dışına çıkamaz.
- **"Bilinmiyor"a alan aç:** her alanı zorunlu yaparsan model uydurur. `None`'a izin vermek, halüsinasyona karşı basit ama etkili bir savunmadır ("uydurma, null bırak" talimatıyla birlikte).
- **Düz tut:** aşırı iç içe şemalar hata oranını artırır. Derin yapı gerekiyorsa iki ayrı çağrıya bölmeyi düşün.

## Alıştırmalar

1. `MeetingSummary` akışını uçtan uca kur: sahte bir transkript yaz, çıkarımı çalıştır, tipli nesneyle çalış. (Bu, modül projesinin çekirdeği — sakla.)
2. Kırılma deneyi: şemadan `output_config`'i kaldırıp sadece "JSON döndür" talimatıyla 20 kez çalıştır; kaç çıktı `model_validate_json`'dan geçiyor? Şemalı sürümle karşılaştır, journal'a yaz.
3. Enum + None savunması: sınıflandırıcına `Literal` kategorileri ve `confidence: float` alanı ekle; belirsiz taleplerde davranışı incele.
4. Retry mekanizmasını test et: şemaya bilerek uymaz bir alan tanımı koy (örn. imkânsız bir kural yaz) ve retry döngüsünün hata notunu modele taşıdığını logdan izle.
