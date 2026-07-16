---
title: "Agents"
order: 5
summary: "Döngüde çalışan LLM: planlama, araç kullanımı, durma koşulları."
resources:
  - title: "Anthropic — Building Effective Agents"
    url: "https://www.anthropic.com/research/building-effective-agents"
---

# Agents

"Agent" sektörün en şişirilmiş kelimesi — ve aslında en basit tanımlardan birine sahip: **agent = LLM + araçlar + döngü.** Ders 3'te bu döngüyü zaten yazdın! Bu ders, o mekanik iskeletin üstüne mühendislik katmanını koyuyor: ne zaman agent kurulur, nasıl kontrol edilir, nerede durur.

## Workflow ve agent ayrımı

İki kavramı ayırt etmek, bu alandaki en pahalı tasarım hatasından korur:

- **Workflow:** adımları **senin kodunun** belirlediği zincir. "Transkripti al → özetle → aksiyonları çıkar → e-posta taslağı üret" — sırayı sen yazdın, model her adımda sadece kendi işini yapıyor.
- **Agent:** adımları **modelin** belirlediği döngü. "Bu bug'ı araştır" — hangi dosyaya bakacağına, hangi aracı çağıracağına, ne zaman bitireceğine model karar veriyor.

Altın kural (Anthropic'in kendi rehberinden): **çözebildiğin en basit yapıyı kur.** Adımlar önceden biliniyorsa workflow yaz — ucuz, hızlı, öngörülebilir, test edilebilir. Agent'ı, adımların **önceden bilinemediği** işlere sakla: açık uçlu araştırma, hata ayıklama, "kaç adım süreceği belli olmayan" görevler.

## Agent'ın anatomisi

Ders 3'teki döngünün production hali şu parçaları ekler:

```python
def run_agent(task: str, max_iterations: int = 15) -> AgentResult:
    messages = [{"role": "user", "content": task}]
    for i in range(max_iterations):                        # 1. sınır
        response = client.messages.create(
            model="claude-opus-4-8", max_tokens=4096,
            system=AGENT_SYSTEM_PROMPT,                     # 2. görev tanımı + durma kuralları
            tools=tools, messages=messages,
        )
        log.info("agent_step", step=i, stop=response.stop_reason,
                 tokens=response.usage.output_tokens)       # 3. gözlemlenebilirlik (Modül 03!)

        if response.stop_reason != "tool_use":
            return AgentResult(answer=text_of(response), steps=i)

        messages.append({"role": "assistant", "content": response.content})
        messages.append({"role": "user", "content": run_tools(response)})

    return AgentResult(answer=None, steps=max_iterations, hit_limit=True)   # 4. dürüst başarısızlık
```

1. **İterasyon sınırı** pazarlıksız: sınırsız döngü = sınırsız fatura + asılı kalan istekler.
2. **System prompt görev sözleşmesidir:** ne yapacağı kadar **ne zaman duracağını** da yaz ("Cevabı bulduğunda araç çağırmayı bırak ve raporla. 10 adımda bulamazsan, neyi denediğini özetleyip dur.").
3. **Her adımı logla** — hangi araç, hangi girdi, kaç token. Agent'lar kara kutuya dönmeye meyillidir; Modül 11'de bunun üstüne tracing kuracaksın.
4. Limit dolunca **başarısızlığı raporla** — sessizce yarım cevap dönme (Modül 05'teki "ground progress claims" ilkesinin kod hali).

## Context yönetimi: agent'ın gerçek zorluğu

Her araç sonucu geçmişe eklenir; 15 adımlık bir koşuda context şişer. Sonuçları: maliyet artar, model "ormanı" kaybeder, en kötüsü window taşar (Modül 05). Pratik savunmalar:

- **Araç çıktılarını özlü tut:** DB'den 500 satır değil, ilgili 10 satır + "490 satır daha var" dön. Aracın çıktısı da bir arayüzdür — tasarla.
- **Büyük içeriği referansla taşı:** dosyanın tamamı yerine yolu + ilgili bölümü ver; model isterse başka araçla derinleşsin.
- **Uzun koşularda özetle:** eski adımları tek özet mesaja indir (ileri teknik; ihtiyaç doğunca).

## Plan-önce deseni

Karmaşık görevlerde modele önce **plan** yaptırmak kaliteyi belirgin artırır:

```
1. Görevi analiz et ve adım listesi çıkar (araç çağırmadan).
2. Planı uygula; her adımda gerekirse planı güncelle.
3. Bittiğinde plana karşı kontrol et: her madde tamam mı?
```

Bu üç cümleyi system prompt'a koymak, "koştur ve umut et"ten çok daha tutarlı sonuç verir. Bittiğinde kendi işini kontrol ettirmek (self-verification) ise ikinci en ucuz kalite kazancıdır.

## Ne zaman agent kurma? (karar listesi)

Şu dört soruya da "evet" diyemiyorsan workflow'da kal:

1. **Adımlar önceden bilinemiyor mu?** (Biliniyorsa → workflow)
2. **Hata tolere edilebilir/yakalanabilir mi?** (Geri alınamaz aksiyonlar varsa → insan onayı olmadan asla)
3. **Değer, maliyeti karşılıyor mu?** (Agent koşusu, tek çağrının 10-50 katı token yakabilir)
4. **Model bu görev türünde yetkin mi?** (Küçük bir testle doğrula — varsayma)

## Alıştırmalar

1. **Workflow önce:** "haftalık görev raporu üret" işini 3 sabit adımlı zincir olarak yaz (istatistik çek → LLM'le yorumlat → markdown rapor). Agent'sız ne kadar ilerlenebildiğini gör.
2. **Sonra agent:** "görevlerimle ilgili şu soruyu araştır" agent'ını kur (araçlar: `get_stats`, `search_tasks`, `get_task_detail`) — plan-önce system prompt'u ve max_iterations=10 ile. Aynı soruyu workflow'la cevaplamayı dene; neden olmadığını journal'a yaz (bu, workflow/agent ayrımının kanıtı).
3. Log analizi: agent'ının bir koşusunun tüm adımlarını yazdır; toplam token ve maliyeti hesapla. Aynı görevi 3 kez koştur — adım sayısı değişiyor mu? (Non-determinizm, agent testlerinin neden zor olduğunun önizlemesi — ders 7'de eval'le cevaplayacağız.)
4. Durma disiplini: cevabı imkânsız bir soru ver ("2031'deki görevlerimi listele") — agent limitte dürüstçe pes ediyor mu, yoksa uydurup duruyor mu? System prompt'taki durma kurallarını buna göre bile.
