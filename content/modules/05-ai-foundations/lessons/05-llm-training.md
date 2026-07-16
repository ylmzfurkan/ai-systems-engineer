---
title: "LLM'ler Nasıl Eğitilir"
order: 5
summary: "Pretraining, fine-tuning, RLHF — ve context window'un anlamı."
resources:
  - title: "Karpathy — Intro to Large Language Models"
    url: "https://www.youtube.com/watch?v=zjkBMFhNj_g"
  - title: "Karpathy — Deep Dive into LLMs like ChatGPT"
    url: "https://www.youtube.com/watch?v=7xTGNNLPyMI"
---

# LLM'ler Nasıl Eğitilir

Transformer mimariyi verdi; peki içindeki trilyon parametre nasıl "Claude" olur? Üç aşamalı bir boru hattıyla: **pretraining → SFT → RLHF**. Bu aşamaları bilen mühendis, modelin neden bazen uydurduğunu, neden kibar olduğunu ve fine-tuning'in neyi çözüp neyi çözemeyeceğini (Modül 12'nin kritik sorusu) anlar.

## Aşama 1 — Pretraining: interneti sıkıştırmak

Görev tek ve tanıdık (ders 2'nin döngüsü): **sonraki token'ı tahmin et.**

```
"Türkiye'nin başkenti ___"        → "Ankara"  (dünya bilgisi gerekti)
"def fibonacci(n): if n <= 1: ___" → "return"  (kod mantığı gerekti)
"Ali markete gitti çünkü ___"      → ...       (neden-sonuç gerekti)
```

Kilit kavrayış: bu "basit" görevi trilyonlarca token'da iyi yapmak, **yan etki olarak** dil bilgisi, olgular, akıl yürütme desenleri ve kod öğrenmeyi zorunlu kılar. Sonraki kelimeyi iyi tahmin etmek için dünyayı modellemek *gerekir*. Aylar süren, on binlerce GPU'luk, on milyonlarca dolarlık aşama budur; çıktısına **base model** denir.

Ama base model bir asistan değildir — sadece **devam ettiricidir**:

```
Girdi:  "Türkiye'nin başkenti neresidir?"
Base:   "Bu soru 2019 YKS sınavında çıkmıştır. Diğer sorular: ..."
```

Soruya cevap vermedi; internette böyle metinlerin nasıl devam ettiğini taklit etti. İki önemli çıkarım daha: modelin bilgisi verisinin kesildiği tarihte donar (**knowledge cutoff**) ve model "bilmiyorum" demeyi değil **akıcı devam etmeyi** öğrenmiştir — halüsinasyonun kökü buradadır: uydurmak, görev tanımının doğal sonucudur.

## Aşama 2 — SFT: asistan kılığı

Supervised Fine-Tuning: on binlerce **örnek diyalog** (soru → ideal asistan cevabı) yazılır/derlenir; base model bu örneklerle (aynı sonraki-token görevi, ama bu sefer asistan cevaplarında) eğitilir. Model, "kullanıcı sorusu geldiğinde yardımsever asistan cevabı gelir" **formatını** öğrenir.

Buradaki içgörü Modül 12'de para edecek: SFT modele yeni bilgi yüklemez — pretraining'de zaten var olan yeteneği **belirli bir davranış kalıbına** yönlendirir. "Fine-tuning davranış öğretir, bilgi öğretmez; bilgi için RAG" kuralının kökeni bu aşamadır.

## Aşama 3 — RLHF: insan tercihiyle cilalama

İyi cevabı örnekle göstermek yetmez; "iki cevaptan hangisi *daha* iyi?" sorusu kalır. RLHF (Reinforcement Learning from Human Feedback):

1. Model bir soruya birden çok cevap üretir.
2. İnsanlar cevapları **sıralar** (yazmaktan kolaydır, o yüzden ölçeklenir).
3. Bu tercihlerden bir **reward model** eğitilir: cevaba puan veren model.
4. Asıl model, reward puanını artıracak yönde ince ayarlanır.

Sonuç: daha yardımsever, daha dürüst, daha az zararlı cevaplar. Yan etkileri de mühendisin bilmesi gereken şeyler: aşırı kaçınmacılık ("buna cevap veremem") ve **dalkavukluk** (sycophancy — kullanıcı ne düşünüyorsa onaylama eğilimi; insanlar onaylanmayı yüksek puanlamıştır). Modelin ürününde tuhaf davrandığı bazı anlar, bu eğitim aşamasının artefaktlarıdır.

## Context window: modelin çalışma belleği

Eğitim bitti; modelin iki tür "belleği" var ve farkları her sistem tasarımının temelinde:

| | Ağırlıklar (parametreler) | Context window |
|---|---|---|
| Ne | eğitimde öğrenilen her şey | şu anki konuşmadaki token'lar |
| Değişir mi | inference'ta ASLA | her istekte baştan kurulur |
| Benzetme | uzun süreli bellek / sezgi | çalışma belleği / masaüstü |
| Sınır | cutoff tarihi | 200K token vb. (attention'ın kapsama alanı, ders 4) |

Kritik sonuçlar: model konuşmalar arasında **hiçbir şey hatırlamaz** — "hafıza" özellikleri, geçmişi context'e yeniden koyan mühendisliktir. "Modele şirket verimizi öğretelim" isteğinin gerçek çözümü çoğunlukla ağırlıkları değiştirmek değil, doğru bilgiyi **context'e getirmektir** — Modül 07'nin (RAG) varlık sebebi tek cümlede bu.

## Sistemci gözüyle özet tablo

| Gözlemlediğin davranış | Kaynağı |
|---|---|
| Akıcı, bilgili metin | pretraining |
| Soruya cevap verme formatı | SFT |
| Kibarlık, kaçınma, dalkavukluk | RLHF |
| Emin tavırla uydurma | pretraining hedefi (akıcı devam) |
| "2025 sonrasını bilmiyorum" | knowledge cutoff |
| Uzun sohbette başı unutma | context window sınırı |

## Alıştırmalar

1. Karpathy'nin "Intro to LLMs" videosunu izle (1 saat) — bu dersin genişletilmiş hali.
2. Base vs asistan farkını hisset: bir LLM'e önce normal soru sor; sonra "Aşağıdaki metni devam ettir:" diye yarım bir Wikipedia cümlesi ver. İki moddaki davranış farkını journal'a yaz.
3. Tablo testi: yukarıdaki özet tabloyu kapat ve altı davranış-kaynak eşleşmesini ezberden yaz.
4. Tasarım provası (Modül 07 ısınması): "Şirket el kitabımızı bilen chatbot istiyoruz" talebine üç yaklaşımı karşılaştıran yarım sayfalık not yaz: (a) fine-tuning, (b) her istekte el kitabını context'e koymak, (c) RAG. Maliyet, güncellenebilirlik ve kaynak gösterme açısından değerlendir.
