---
title: "LLM API'leri ve Prompt Design"
order: 1
summary: "Claude API ile programatik çalışma; system prompt, few-shot ve prompt tasarımı."
resources:
  - title: "Anthropic — Prompt Engineering"
    url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview"
  - title: "Anthropic — Messages API"
    url: "https://docs.anthropic.com/en/api/messages"
---

# LLM API'leri ve Prompt Design

Modül 05'te modelin içini öğrendin; şimdi perspektif dönüyor: model artık senin için **sistemlerine bağlayacağın bir bileşen**. Bu modülün tamamı tek bir beceriyi inşa ediyor — LLM'i güvenilir, ölçülebilir, üretim kalitesinde kullanmak. İlk adım: API ve prompt.

## Kurulum ve ilk çağrı

```bash
uv add anthropic
export ANTHROPIC_API_KEY="sk-ant-..."   # Modül 00 kuralı: asla koda gömme
```

```python
import anthropic

client = anthropic.Anthropic()          # anahtarı ortamdan okur

response = client.messages.create(
    model="claude-opus-4-8",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Merhaba! Tek cümleyle kendini tanıt."}],
)
print(response.content[0].text)
print(response.usage.input_tokens, response.usage.output_tokens)   # fatura buradan
```

Modül 05'in kavramları API alanlarında vücut buluyor: `max_tokens` üretim döngüsünün üst sınırı, `usage` token sayaçları (maliyet hesabın!), model üretimi hâlâ o "sonraki token" döngüsü — sadece artık HTTP'nin arkasında.

## Mesaj yapısı: üç rol

```python
response = client.messages.create(
    model="claude-opus-4-8",
    max_tokens=1024,
    system="Sen bir Türkçe yazım editörüsün. Sadece düzeltilmiş metni döndür, açıklama ekleme.",
    messages=[
        {"role": "user", "content": "yarın toplantı var geliyomusun"},
        {"role": "assistant", "content": "Yarın toplantı var, geliyor musun?"},   # few-shot örnek
        {"role": "user", "content": "proje bitti mi acaba bilgin varmı"},
    ],
)
```

- **system** — modelin kimliği ve kuralları. Kullanıcı mesajlarından ayrı, daha yüksek öncelikli bir kanal.
- **user / assistant** — konuşma geçmişi. **API stateless'tır**: model hiçbir şey hatırlamaz (Modül 05, context window dersi); her istekte tüm geçmişi sen gönderirsin. "Sohbet uygulaması" dediğin şey, geçmişi biriktirip yeniden gönderen bir listedir.
- Geçmişe koyduğun assistant mesajları **few-shot örnek** işlevi görür: modele davranışı anlatmak yerine göstermiş olursun.

Not: Modül 05'te öğrendiğin `temperature` kavramsal olarak hâlâ geçerli, ama en yeni Claude modelleri bu parametreyi kaldırdı — davranış yönlendirme artık prompt'la yapılıyor. Eski modellerde ve başka sağlayıcılarda karşına çıkmaya devam edecek.

## Prompt design: istek değil, spesifikasyon

Amatör prompt bir dilektir ("şu metni özetle"); profesyonel prompt bir **spesifikasyondur**. Dört yapı taşı:

```python
system = """Sen bir müşteri destek talebi sınıflandırıcısısın.

Görev: Verilen talebi tam olarak şu kategorilerden birine ata:
billing, technical, account, other

Kurallar:
- Sadece kategori adını döndür, başka hiçbir şey yazma.
- Birden fazla konu varsa baskın olanı seç.
- Emin değilsen "other" seç; asla yeni kategori uydurma.

Örnekler:
Talep: "Kartımdan iki kez para çekilmiş" → billing
Talep: "Şifremi unuttum, giriş yapamıyorum" → account
"""
```

1. **Rol** — modelin kim olduğu (davranış dağılımını daraltır).
2. **Görev + kurallar** — ne yapılacak ve sınırlar. Belirsizlik bırakma: model boşluğu tahminle doldurur.
3. **Few-shot örnekler** — özellikle format ve sınır durumları için, anlatmaktan güçlüdür.
4. **Yapı işaretleri** — uzun prompt'larda bölümleri XML etiketiyle ayır (`<document>...</document>`, `<rules>...</rules>`); model bölüm sınırlarını net görür, sen de kullanıcı verisi ile talimatı ayırmış olursun (bu ayrımın güvenlik boyutu Modül 10'da).

## Streaming

Modül 03'te SSE altyapısını kurdun; işte ona bağlanacak kaynak:

```python
with client.messages.stream(
    model="claude-opus-4-8",
    max_tokens=2048,
    messages=[{"role": "user", "content": "RAG mimarisini 5 paragrafta anlat"}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)       # FastAPI'de: yield ile SSE'ye bas
    final = stream.get_final_message()         # usage vb. için tam mesaj
```

Uzun üretimlerde streaming sadece UX değil, zorunluluktur — tek büyük cevabı bekleyen HTTP istekleri timeout'a düşer.

## Prompt = kod

Bu modülün en önemli zihniyet değişimi: prompt'lar string değil, **davranış tanımlayan kod**dur. Sonuçları:

- Koda gömme; ayrı dosyada/modülde tut, **versiyonla** (Git'in var!).
- Değişikliği "deneyip bakarak" değil, **eval'le** doğrula (ders 7 — bu modülün kalbi).
- Hata mesajı gibi prompt'u da okunur yaz: 6 ay sonra sen anlayacaksın.

## Alıştırmalar

1. API'yi bağla, ilk çağrını yap; `usage` değerleriyle isteğin maliyetini elle hesapla (fiyatlar: docs.anthropic.com).
2. Sınıflandırıcı prompt'unu kur ve 10 sahte destek talebiyle test et. Sonra kuralları bilinçli belirsizleştir ("kategorilerden birini seç" de, listeyi verme) — davranış farkını gözle.
3. Few-shot deneyi: aynı görevde 0, 2 ve 5 örnekli sürümleri karşılaştır; hangi noktada format hataları kayboluyor?
4. Stateless kanıtı: iki ayrı `create` çağrısında önce adını söyle, sonra "adım ne?" diye sor. Sonra geçmişi listeye biriktirip aynı deneyi yap. Modül 05'teki "hafıza mühendisliktir" cümlesi artık senin kodun.
