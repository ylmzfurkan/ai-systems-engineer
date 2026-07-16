---
title: "Quantization, MoE ve Verimlilik"
order: 6
summary: "Modeller nasıl küçültülür ve ucuzlatılır: quantization, MoE, distillation."
resources:
  - title: "Hugging Face — Quantization"
    url: "https://huggingface.co/docs/transformers/main/en/quantization/overview"
  - title: "Mixture of Experts Explained (Hugging Face)"
    url: "https://huggingface.co/blog/moe"
---

# Quantization, MoE ve Verimlilik

Modülün son dersi, teoriyi cüzdana bağlıyor. Production'da AI sistemi kuran mühendisin günlük soruları şunlardır: *Bu model bu donanıma sığar mı? İstek başına kaça mal olur? Daha ucuz model yeterli mi?* Bu dersin üç kavramı — quantization, MoE, distillation — bu soruların sözlüğü.

## Önce aritmetik: model belleğe nasıl sığar?

Parametreler sayıdır ve her sayının bir hassasiyeti (bit genişliği) vardır:

```
7B  model × 16 bit (2 byte)  = ~14 GB      → tüketici GPU'ya (24GB) sığar
70B model × 16 bit           = ~140 GB     → çoklu-GPU sunucu gerekir
70B model × 4 bit (0.5 byte) = ~35 GB      → tek büyük GPU'ya sığabilir!
```

Bu kaba çarpım (parametre × byte), Modül 12'de model seçerken ilk yapacağın hesap. Üstüne inference sırasında **KV cache** de bellek yer (ders 4'ten hatırla: uzun context = daha çok cache = daha çok bellek).

## Quantization: hassasiyeti kırp

Fikir: ağırlıkları 16-bit yerine 8 veya 4 bit ile temsil et. Kayıplı sıkıştırmadır — fotoğrafın RAW→JPEG hali: dosya 4'te 1'e iner, göz farkı zor seçer.

Neden bu kadar az kayıpla mümkün? Ağırlıklar dar bir aralıkta yoğunlaşır ve model **fazlalıklıdır** (redundant): milyarlarca parametrenin her birinin tam hassasiyeti kritik değildir. 4-bit'te tipik sonuç: bellek 4× küçülür, hız artar, benchmark'larda birkaç puanlık düşüş.

Pratik sözlük (Modül 12'de kullanacaksın):

- **GGUF** — CPU/Mac odaklı format; Ollama'nın kullandığı. Laptop'ta model çalıştırmanın standardı.
- **AWQ / GPTQ** — GPU inference için quantization yöntemleri (vLLM ile).
- **Q4, Q8** gibi etiketler bit genişliğini söyler: Q4 = 4-bit.
- **QLoRA** — quantize edilmiş model üstünde fine-tuning (Modül 12'nin ana tekniği).

Mühendislik kuralı (Modül 12 projesinde uygulatacağız): kalite kaybını **hisle değil eval'le** ölç — kendi görevinin test setinde Q4 ile Q8'i karşılaştır; genel benchmark senin görevini temsil etmeyebilir.

## MoE: herkes çalışmasın

Standart ("dense") transformer'da her token, **tüm** parametrelerden geçer. Mixture of Experts'te her bloğun MLP'si (ders 4: bilginin işlendiği/depolandığı yer) birden çok paralel **expert**'e bölünür; küçük bir **router** her token'ı en uygun 1-2 expert'e yollar:

```
Dense:  token → [tek dev MLP]                       → tüm parametreler çalışır
MoE:    token → router → [expert 3 ve 7 seçildi]    → parametrelerin ~%5-10'u çalışır
```

Sonuç: **toplam parametre** büyük (bilgi kapasitesi yüksek) ama **token başına hesap** küçük (hız/maliyet düşük). "671B parametreli ama 37B aktif" gibi model tanıtımlarının anlamı budur. Bedelleri: tüm expert'ler yine de **bellekte** durmalı (bellek tasarrufu yok, hesap tasarrufu var) ve eğitimi dengelemek zordur (router bazı expert'leri kayırabilir). Modern frontier modellerin çoğunun MoE olmasının sebebi bu takas: kapasite ↑, istek maliyeti ↓.

## Distillation: büyükten küçüğe öğretme

Üçüncü verimlilik yolu: büyük "öğretmen" modelin çıktılarıyla küçük "öğrenci" model eğitmek. Küçük model, kendi başına ulaşamayacağı kaliteye, öğretmenin davranışını taklit ederek yaklaşır. Piyasadaki "mini/flash/haiku" sınıfı hızlı modellerin arkasındaki fikirlerden biri. Sistem tasarımındaki yansıması **model kademelendirme** (Modül 11): kolay istekleri ucuz/küçük modele, zorları büyüğe yönlendir — maliyet optimizasyonunun ana deseni.

## Karar çerçevesi: üçgenin neresindesin?

Her model seçimi üç köşe arasında pazarlıktır: **kalite — maliyet — hız.**

| Senaryo | Akıllı seçim |
|---|---|
| Karmaşık akıl yürütme, kod üretimi | büyük frontier model (kaliteden taviz yok) |
| Basit sınıflandırma, özetleme, yüksek hacim | küçük/ucuz model + iyi prompt (çoğu zaman yeter) |
| Veri dışarı çıkamaz (gizlilik/regülasyon) | open-weight model, kendi donanımında, quantize |
| Laptop'ta prototip | Ollama + GGUF Q4 |

Ve altın kural: **önce en iyi modelle prototiple** (görevin çözülebilir olduğunu kanıtla), **sonra aşağı in** (eval'le "ne kadar ucuza aynı kalite" ara). Tersi sıra — ucuz modelle başlayıp başarısız olmak — sana görevin mi zor, modelin mi zayıf olduğunu söylemez.

## Modül biterken

Artık elinde tam bir zincir var: vektörler → nöronlar → tokens/embeddings → attention → eğitim aşamaları → verimlilik. Modül projesi (tiny transformer) bu zinciri kodda birleştirmen için. Sonraki modülde perspektif dönüyor: modelin **içini** kurcalamayı bırakıp onu **API üzerinden sistemlere bağlamaya** başlıyoruz — mühendisliğin asıl sahnesi.

## Alıştırmalar

1. Ollama'yı aç (Modül 00'da kurmadıysan: `brew install ollama`), küçük bir modeli iki quantization seviyesinde çek (örn. `llama3.2:3b` varyantları), aynı 5 soruyu sor; hız ve kalite gözlemini journal'a yaz.
2. Bellek hesabı pratiği: 8B, 32B ve 405B modeller için 16-bit ve 4-bit bellek ihtiyacını hesapla; her birinin hangi donanım sınıfına sığdığını yaz (24GB tüketici GPU / 80GB A100 / çoklu GPU).
3. Hugging Face'in MoE blog yazısını oku; "toplam vs aktif parametre" ayrımını iki cümleyle anlat.
4. Karar antrenmanı: üç gerçek senaryo yaz (örn. destek taleplerini etiketleme, hukuki sözleşme analizi, çevrimdışı saha uygulaması) ve her biri için model sınıfı seç + bir cümle gerekçe. Bu, Modül 13'teki tasarım egzersizlerinin mikro provası.
