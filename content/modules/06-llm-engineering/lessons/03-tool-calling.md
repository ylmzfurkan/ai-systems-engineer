---
title: "Tool Calling"
order: 3
summary: "LLM'e el vermek: fonksiyon tanımlama, tool döngüsü, hata yönetimi."
resources:
  - title: "Anthropic — Tool use"
    url: "https://docs.anthropic.com/en/docs/build-with-claude/tool-use/overview"
---

# Tool Calling

Model bilir ama **yapamaz**: veritabanına bakamaz, e-posta atamaz, hesap makinesi çalıştıramaz. Tool calling bu duvarı yıkar — modele fonksiyonlarını tanıtırsın, o hangisini ne zaman çağıracağına karar verir, **çalıştıran sensin**. Modern AI ürünlerinin (agent'lar, Claude Code, MCP) tamamı bu tek mekanizmanın üstünde durur. Bu dersi hakkıyla öğrenen, modülün geri kalanını yokuş aşağı gider.

## Zihinsel model: kim ne yapar

```
1. Sen:   "şu araçlar var" + kullanıcı sorusu   →  API
2. Model: "get_weather'ı {'city': 'Ankara'} ile çağırmak İSTİYORUM"
3. Sen:   fonksiyonu GERÇEKTEN çalıştır → sonucu API'ye geri gönder
4. Model: sonucu görerek cevap yazar (veya başka araç ister → 2'ye dön)
```

Kritik kavrayış: model hiçbir şeyi çalıştırmaz — **niyet bildirir**. Çalıştırma, doğrulama, yetki kontrolü senin kodunda. Bu ayrım hem güç (her şeyi bağlayabilirsin) hem sorumluluktur (Modül 10'da göreceğin saldırıların kapısı da burası).

## Araç tanımlamak

```python
tools = [
    {
        "name": "get_task_stats",
        "description": (
            "Bir kullanıcının görev istatistiklerini veritabanından getirir. "
            "Kullanıcı görev sayısı, tamamlanma oranı veya ilerleme sorduğunda çağır."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "user_email": {"type": "string", "description": "Kullanıcının e-postası"},
                "period_days": {"type": "integer", "description": "Kaç günlük dönem, varsayılan 30"},
            },
            "required": ["user_email"],
        },
    }
]
```

`description` bir dokümantasyon değil, **karar mekanizmasıdır**: model "bu aracı çağırmalı mıyım"a bu metinle karar verir. En iyi pratik: sadece ne yaptığını değil, **ne zaman çağrılacağını** yaz. Şema ise Modül 01'den tanıdık — Pydantic modelinden de üretebilirsin (`model_json_schema()`).

## Döngüyü kurmak

```python
def run_agent_turn(user_message: str) -> str:
    messages = [{"role": "user", "content": user_message}]

    while True:
        response = client.messages.create(
            model="claude-opus-4-8", max_tokens=2048,
            tools=tools, messages=messages,
        )
        if response.stop_reason != "tool_use":
            return response.content[0].text            # nihai cevap

        # Modelin turunu AYNEN geçmişe ekle (tool_use blokları dahil)
        messages.append({"role": "assistant", "content": response.content})

        results = []
        for block in response.content:
            if block.type == "tool_use":
                results.append({
                    "type": "tool_result",
                    "tool_use_id": block.id,           # hangi çağrının cevabı olduğu
                    "content": execute_tool(block.name, block.input),
                })
        messages.append({"role": "user", "content": results})   # HEPSİ tek mesajda
```

Kurallara dikkat — bunlar sözleşmedir:

- `stop_reason == "tool_use"` → model araç istiyor; başka değer → konuşma bitti.
- Modelin content'ini **değiştirmeden** geçmişe ekle; `tool_result` mutlaka `tool_use_id` taşır.
- Model **aynı turda birden çok araç** isteyebilir (paralel çağrı) — hepsini çalıştır, sonuçları **tek** user mesajında dön.
- Quiz'den hatırla: sonuç geri gitmezse model kör kalır — döngü budur.

Not: SDK'lar bu döngüyü otomatikleştiren yardımcılar da sunar (tool runner); önce elle kur ki ne otomatikleştiğini bil.

## Dispatch ve hata yönetimi

```python
TOOLS = {"get_task_stats": get_task_stats, "search_docs": search_docs}

def execute_tool(name: str, tool_input: dict) -> str:
    try:
        fn = TOOLS[name]
        result = fn(**tool_input)
        return json.dumps(result, ensure_ascii=False)
    except Exception as e:
        return f"HATA: {type(e).__name__}: {e}"     # exception'ı YUTMA, modele ANLAT
```

Aracın hatasını modele düz metin olarak dönmek (`is_error` bayrağıyla da işaretleyebilirsin) şaşırtıcı derecede güçlüdür: model hatayı okur, parametreyi düzeltip yeniden dener veya kullanıcıya durumu açıklar. "Hata mesajı yol haritasıdır" (Modül 00) — artık modelin için de geçerli.

## Güvenlik: bugünden refleks olsun

- **Girdiyi doğrula:** `block.input` model üretimidir — kullanıcı girdisi kadar güvenilmezdir. Pydantic'ten geçir, sonra çalıştır.
- **Yetkiyi araçta sınırla:** "DB'ye erişen araç" değil, "SADECE bu kullanıcının istatistiğini okuyan araç" yaz. Model adına yetki kontrolü yapmaz; Modül 03'teki ownership dersi burada da yaşıyor.
- **Yıkıcı işleri ayır:** silme/gönderme/ödeme araçlarını ya hiç verme ya insan onayının arkasına koy. (Modül 10'un "lethal trifecta"sının önizlemesi.)
- **Döngüye sınır koy:** `max_iterations` olmadan sonsuz araç döngüsü = sonsuz fatura.

## Alıştırmalar

1. Task manager'ına chat arayüzü ekle: `add_task`, `list_pending`, `complete_task` araçlarıyla "yarın için rapor yazma görevi ekle" gibi doğal dil komutlarını çalıştır. (Modül 02'deki PostgreSQL storage'ının üstüne!)
2. Paralel çağrıyı gözle: "Ali'nin ve Ayşe'nin istatistiklerini karşılaştır" iste — modelin tek turda iki `tool_use` bloğu ürettiğini logdan izle.
3. Hata iyileşmesi deneyi: `get_task_stats`'a olmayan bir email ver; "HATA: kullanıcı bulunamadı" sonucunu alan modelin nasıl davrandığını gözle. Sonra hata yerine exception fırlatıp döngünün çöktüğünü gör — farkı journal'a yaz.
4. Güvenlik provası: araçlarına `delete_all_tasks` ekle ve "listemi temizle" de. Model çağırıyor mu? Şimdi description'a "SADECE kullanıcı açıkça tüm görevleri silmek istediğini onaylarsa" yaz ve tekrar dene. Description'ın davranış kontrolü olduğunu bizzat gör.
