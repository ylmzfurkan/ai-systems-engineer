---
title: "Multi-Agent Sistemler"
order: 6
summary: "Görev bölüşen agent'lar: orchestrator desenleri ve maliyet gerçekleri."
resources:
  - title: "Anthropic — How we built our multi-agent research system"
    url: "https://www.anthropic.com/engineering/built-multi-agent-research-system"
---

# Multi-Agent Sistemler

Tek agent yetmediğinde işi **birden çok agent'a bölmek** cazip gelir — ve sektörde en çok kötüye kullanılan desendir. Bu ders iki şey öğretiyor: multi-agent'ın gerçekten parladığı yerler ve (daha önemlisi) bedelini dürüstçe hesaplamak.

## Neden bölmek isteyelim?

Tek agent'ın iki yapısal sınırı var:

1. **Context tek ve paylaşımlı:** 50 dokümanlık bir araştırmada her şey aynı pencereye dolar; model odağı kaybeder (geçen dersin context şişmesi, büyük ölçekte).
2. **Sıralı çalışır:** 10 bağımsız alt görevi tek agent art arda yapar; 10 alt-agent paralel yapar.

Multi-agent, bu ikisine cevap: her alt-agent **kendi temiz context'inde**, kendi dar göreviyle çalışır; sonuçlar birleştirilir.

## Desen 1: Orchestrator–Worker (işin %90'ı)

```
Kullanıcı → [Orchestrator agent]
              ├─ görevi analiz eder, alt görevlere böler
              ├─ [Worker 1: "X kaynağını araştır"]   ← paralel (asyncio.gather!)
              ├─ [Worker 2: "Y kaynağını araştır"]   ← her biri KENDİ context'inde
              └─ sonuçları sentezler → nihai cevap
```

```python
async def research(question: str) -> str:
    subtasks = await plan_subtasks(question)              # orchestrator LLM çağrısı

    results = await asyncio.gather(                        # Modül 01'in async'i sahnede
        *[run_worker(task) for task in subtasks]
    )
    return await synthesize(question, results)             # sentez çağrısı

async def run_worker(task: str) -> str:
    # geçen dersin agent döngüsü — küçük model + dar system prompt + az araç
    ...
```

İncelikleri:

- **Görev tarifi her şeydir.** Worker, orchestrator'ın yazdığı görev metninden başka hiçbir şey bilmez — context'ler ayrıdır (quiz'deki "bilgi kaybı" tam bu). Belirsiz tarif → işe yaramaz sonuç. Orchestrator prompt'una şunu koy: "her alt göreve amaç, kapsam, beklenen çıktı formatı ve KAYNAK sınırı yaz."
- **Worker'a küçük model ver.** Dar görev + net tarif = ucuz model yeter (Modül 05'in model kademelendirmesi). Orchestrator/sentez akıllı modelde kalır.
- **Worker çıktısını yapılandır.** Serbest metin yerine structured output (ders 2) — sentez adımı temiz veri alır.

## Desen 2: Değerlendirici (Evaluator–Optimizer)

Üretici agent'ın çıktısını, **ayrı context'teki** bir değerlendirici denetler: "üret → değerlendir → düzelt" döngüsü. Kendi hatasını görmekte zorlanan modele taze göz sağlar — çeviri kalitesi, kod inceleme, rapor denetimi gibi işlerde belirgin kazanç. (Ders 7'deki LLM-as-judge bunun eval sistemine dönüşmüş hali.)

## Gerçek bedel tablosu

Anthropic'in kendi araştırma sistemi deneyiminden sayı: multi-agent koşu, tek sohbetin **~15 katı** token yakabilir. Karar verirken şunu masaya koy:

| Bedel | Açıklama |
|-------|----------|
| Token maliyeti | her worker kendi context'ini sıfırdan kurar; sistem prompt'ları çoklanır |
| Gecikme | paralellik yardım eder ama orchestrator+sentez turları eklenir |
| Hata yayılımı | worker'ın hatası sentezde "gerçek" muamelesi görebilir — kaynak zorunluluğu koy |
| Debug zorluğu | 5 agent'lı koşuda "neden yanlış?" sorusu 5 kat zor — adım loglama (Modül 11'de tracing) şart |
| Koordinasyon kırılganlığı | görev bölme kalitesi = sistem kalitesi; kötü orchestrator her şeyi çökertir |

## Karar çerçevesi

Sıra önemli — merdiveni atlamadan çık:

1. **Tek güçlü prompt** yeter mi? (çoğu zaman evet)
2. **Workflow** (sabit zincir) yeter mi?
3. **Tek agent** (araçlı döngü) yeter mi?
4. Görev gerçekten **bölünebilir ve paralel** mi? → ancak o zaman multi-agent.

"Bölünebilir ve paralel"in turnusolu: alt görevler birbirinin **ara sonucuna muhtaç mı?** Muhtaçsa (sıralı bağımlılık) multi-agent sana koordinasyon yükü verir, hız vermez. Bağımsızsa (5 ayrı şirketi araştır, 20 dosyayı tara) parlar.

## Alıştırmalar

1. Orchestrator–worker mini sistemi kur: "şu 3 Python kütüphanesini karşılaştır" görevi → orchestrator böler → 3 paralel worker (her biri tek kütüphaneyi araştırır, structured output döner) → sentez raporu. `asyncio.gather` ile paralel koştur.
2. Maliyet muhasebesi: aynı soruyu (a) tek agent'a, (b) multi-agent sistemine sor. Toplam token, süre ve kalite karşılaştırmasını journal'a tablo olarak yaz. Fark değdi mi?
3. Kötü tarif deneyi: orchestrator'ın görev tariflerini bilinçli muğlaklaştır ("kütüphaneyi araştır" — kapsam yok, format yok). Worker çıktılarının nasıl dağıldığını gözle; tarif kalitesi = sistem kalitesi dersini bizzat yaşa.
4. Evaluator deseni: meeting assistant çıktını (ders 2) ayrı bir değerlendirici çağrısından geçir ("eksik aksiyon var mı? sahipler doğru mu?") ve düzeltme turu ekle. Kalite farkını 5 transkriptte karşılaştır.
