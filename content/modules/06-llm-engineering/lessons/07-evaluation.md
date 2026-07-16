---
title: "Evaluation: LLM'i Ölçmek"
order: 7
summary: "Eval dataset'leri, regression eval'ler ve LLM-as-judge — 'iyi çalışıyor gibi'den kurtul."
resources:
  - title: "Hamel Husain — Your AI Product Needs Evals"
    url: "https://hamel.dev/blog/posts/evals/"
  - title: "Anthropic — Define your success criteria"
    url: "https://docs.anthropic.com/en/docs/test-and-evaluate/define-success"
---

# Evaluation: LLM'i Ölçmek

Bu modülün — belki tüm roadmap'in — en ayırt edici dersi. LLM uygulaması yapan **çok**; onu ölçebilen **az**. "Demo'da iyi görünüyor" ile "1000 gerçek vakada %94 doğru" arasındaki fark, hobi ile mühendislik arasındaki farktır. İşe alımlarda "eval nasıl kurarsın?" sorusu, junior/senior ayrımının turnusoludur.

## Problem: LLM'de klasik test neden yetmez

Modül 01'de pytest öğrendin: `assert f(2) == 4` — deterministik dünya. LLM dünyasında aynı girdi farklı çıktılar üretebilir ve "doğru cevap" çoğu zaman tek değildir ("iyi özet" nedir?). Ama çözüm testi bırakmak değil — **testin şeklini değiştirmek**: tek doğru yerine **ölçüt**, tek vaka yerine **dataset**, geçti/kaldı yerine **skor**.

## Eval sisteminin üç parçası

### 1. Dataset: gerçeklikten beslenen vaka koleksiyonu

```python
# evals/classification_cases.py
CASES = [
    {"input": "Kartımdan iki kez çekim yapılmış", "expected": "billing"},
    {"input": "Şifremi unuttum",                   "expected": "account"},
    {"input": "Uygulama açılmıyor ama faturamda da hata var", "expected": "billing"},  # zor vaka!
    # ...
]
```

Kurallar: **20-50 vakayla başla** (mükemmeli bekleme), **zor/sınır vakaları özellikle koy** (kolay vakalar bilgi vermez), **production'a çıkınca gerçek hatalardan besle** (kullanıcının şikayet ettiği her vaka dataset'e girer — en değerli kaynak budur).

### 2. Ölçüm: iki tür yargıç

**Kod tabanlı (mümkün olan her yerde tercih et):** çıktı programatik denetlenebiliyorsa exact match, "şu alanı içeriyor mu", "geçerli JSON mu", "kaynak gösteriyor mu" gibi assertion'lar — ucuz, hızlı, deterministik.

```python
def eval_classification() -> float:
    correct = sum(1 for c in CASES if classify(c["input"]) == c["expected"])
    return correct / len(CASES)
```

**LLM-as-judge (öznel kalite için):** "özet iyi mi?" sorusunu kod cevaplayamaz; ayrı bir LLM çağrısı değerlendirir (geçen dersin evaluator deseni, ölçüm aracına dönüşmüş hali):

```python
JUDGE_PROMPT = """Bir toplantı özetini değerlendireceksin.
<transcript>{transcript}</transcript>
<summary>{summary}</summary>

Ölçütler (her biri için true/false):
- faithful: özetteki her iddia transkriptte gerçekten var mı?
- complete: transkriptteki tüm kararlar özete girmiş mi?
- concise: gereksiz tekrar/dolgu yok mu?
Kısa gerekçe + üç boolean döndür."""
# çıktıyı structured output ile al (ders 2!) → JudgeVerdict(faithful=..., ...)
```

Judge incelikleri: ölçütleri **tek tek boolean** yap ("1-10 puan ver" tutarsızdır), gerekçe iste (denetlenebilirlik), judge'ın kendisini de birkaç elle-etiketlenmiş vakayla doğrula ("judge'ı kim denetler?" sorusunun cevabı: sen, örneklemle).

### 3. Koşucu: tek komutla rapor

```bash
uv run python -m evals.run
# classification: 34/36 (94.4%)  |  önceki: 91.7%  ✓
# summary faithful: 18/20        |  önceki: 19/20  ⚠ GERİLEME
```

Eval koşucun `pytest` kadar erişilebilir olmalı: tek komut, karşılaştırmalı çıktı, CI'a bağlanabilir (Modül 09'da bağlayacaksın).

## Regression eval: asıl disiplin

Quiz'den hatırla: prompt değişikliği refactor gibidir — bir yeri düzeltirken başka yeri bozar. Disiplin şu:

```
prompt/model/parametre değişikliği → TÜM dataset'i koş → skorları ÖNCEKİYLE karşılaştır → sonra merge
```

Bu döngü kurulunca prompt geliştirme el yordamından çıkar, mühendisliğe döner: "değişiklik X, doğruluğu %91→%94 yaptı ama faithfulness'ı %95→%90 düşürdü — reddedildi" cümlesini kurabilen kişi, ekipteki en değerli kişidir.

## Agent'ları değerlendirmek

Agent'larda (ders 5) iki seviye ölç:

- **Sonuç (end-to-end):** görev başarıldı mı? — nihai metrik.
- **Süreç:** doğru araçlar mı çağrıldı, kaç adım sürdü, maliyet ne? — teşhis metriği. ("Başardı ama 40 adımda" bir başarı değildir.)

Non-determinizme karşı: her vakayı 3-5 kez koş, başarı **oranı** raporla. "Bazen çalışıyor" bir gözlem değil, ölçülecek bir orandır.

## Alıştırmalar

1. Sınıflandırıcın (ders 1) için 30 vakalık dataset + kod tabanlı eval koşucusu yaz. Baseline skoru kaydet.
2. Regression'ı bizzat yaşa: prompt'u "iyileştir" (örneğin kuralları kısalt), eval'i koş. Skor ne oldu? En az bir gerilemeyi yakalayana kadar dene — o an, bu dersin varlık sebebini hissettiğin andır.
3. Meeting assistant'ına LLM-as-judge kur: faithful/complete/concise üçlüsü, structured output'lu judge, 10 transkriptlik dataset. Judge'ın 3 vakadaki kararını elle kontrol et — katılıyor musun?
4. Modül projesi hatırlatması: üç projenin de eval seti zorunlu. Bu dersteki koşucuyu ortak altyapı olarak tasarla (`evals/` paketi) — üç projede yeniden kullan.
