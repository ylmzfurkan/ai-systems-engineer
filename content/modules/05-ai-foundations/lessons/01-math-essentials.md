---
title: "Matematik Temelleri: Vektörler ve Olasılık"
order: 1
summary: "Bu işin gerektirdiği kadar linear algebra ve probability."
resources:
  - title: "3Blue1Brown — Essence of Linear Algebra"
    url: "https://www.3blue1brown.com/topics/linear-algebra"
  - title: "3Blue1Brown — Vectors (bölüm 1)"
    url: "https://www.youtube.com/watch?v=fNk_zzaMoSs"
---

# Matematik Temelleri: Vektörler ve Olasılık

Korkma: araştırmacı olmayacaksın, **sistem kuran mühendis** olacaksın. Gereken matematik şaşırtıcı derecede azdır — ama o az kısım pazarlıksızdır. Bu dersteki dört kavram (vektör, dot product, softmax, gradyan) önümüzdeki beş modülün tamamında tekrar tekrar karşına çıkacak.

## Vektör: sayı listesi = uzayda nokta

```python
kedi  = [0.2, -1.3, 0.7]     # 3 boyutlu vektör
köpek = [0.3, -1.1, 0.8]
araba = [-2.0, 0.9, -0.4]
```

Bir vektörü iki türlü okuyabilirsin: sayı listesi (programcı gözü) veya çok boyutlu uzayda bir **nokta/yön** (geometri gözü). AI'ın numarası şudur: kelimeleri, cümleleri, görselleri vektöre çevirir — ve "anlamca benzer" şeyleri uzayda **yakın noktalara** koyar. Yukarıda kedi ile köpeğin sayıları benzer, araba uzak — embedding dediğimiz şeyin (ders 3) minyatürü bu.

Gerçek modellerde boyut 3 değil binlercedir; hayal edemezsin, gerek de yok — geometri sezgisi 3 boyuttan taşınır.

## Dot product: benzerlik ölçer

İki vektörün karşılıklı elemanlarını çarpıp topla:

```python
def dot(a: list[float], b: list[float]) -> float:
    return sum(x * y for x, y in zip(a, b))

dot(kedi, köpek)   #  2.05  → aynı yöne bakıyorlar (benzer)
dot(kedi, araba)   # -1.85  → zıt yönler (alakasız)
```

Geometrik anlamı: iki vektör aynı yöne bakıyorsa büyük pozitif, dikse sıfır, zıtsa negatif. Vektör boylarından arındırılmış haline **cosine similarity** denir (-1 ile 1 arası):

```python
import math

def cosine(a, b):
    norm = lambda v: math.sqrt(sum(x * x for x in v))
    return dot(a, b) / (norm(a) * norm(b))
```

Bu fonksiyon, Modül 07'de RAG'in kalbi olacak: "soruya en benzer dokümanı bul" = "cosine similarity'si en yüksek vektörü bul". Attention (ders 4) da özünde dot product'tır: "bu token şu token'a ne kadar baksın" sorusu, iki vektörün çarpımıyla cevaplanır.

**Matris** = vektörlerin satırlar halinde istiflenmişi. Matris çarpımı = çok sayıda dot product'ın toplu yapılması. Neural network'ün "katmanı" dediğimiz şey aslında budur: girdi vektörü × ağırlık matrisi. GPU'ların AI'da kral olmasının sebebi, bu çarpımı devasa paralellikte yapabilmeleri.

## Olasılık ve softmax

LLM her adımda bir sonraki token için **olasılık dağılımı** üretir: tüm seçenekler 0-1 arası değer alır, toplamları 1'dir.

Model içeride ham skorlar (logit) üretir: `[2.1, 0.5, -1.0]`. Bunları dağılıma çeviren fonksiyon **softmax**:

```python
def softmax(logits: list[float]) -> list[float]:
    exps = [math.exp(x) for x in logits]
    total = sum(exps)
    return [e / total for e in exps]

softmax([2.1, 0.5, -1.0])   # [0.79, 0.16, 0.04] — toplamı 1
```

Üstel fonksiyon araları açar: en yüksek skor, orantısından fazlasını alır. API'lerdeki **temperature** parametresi tam burada yaşar: logit'ler temperature'a bölünür. Düşük temperature (0.2) farkları büyütür → model hep en olası token'ı seçer (deterministik, tutarlı); yüksek (1.0+) dağılımı düzleştirir → çeşitlilik ve sürpriz artar. Yıllardır gördüğün o parametrenin tüm sırrı bu bölme işlemidir.

```python
def softmax_t(logits, temperature=1.0):
    return softmax([x / temperature for x in logits])

softmax_t([2.1, 0.5, -1.0], 0.5)   # [0.95, 0.04, 0.00] — keskinleşti
softmax_t([2.1, 0.5, -1.0], 2.0)   # [0.55, 0.25, 0.12] — düzleşti
```

## Gradyan: "hangi yöne gidersem hata azalır"

Öğrenmenin tamamı tek cümledir: *modelin hatasını ölç, her ağırlık için "bu ağırlığı hangi yönde oynatırsam hata azalır"ı hesapla, o yönde küçük bir adım at, milyarlarca kez tekrarla.*

O "hangi yön" bilgisinin adı **gradyan**; küçük adımlarla inişin adı **gradient descent**. Sezgi: sisli bir dağda gözün kapalı aşağı inmek — her adımda ayağınla eğimi yoklar, en dik iniş yönüne küçük bir adım atarsın. "Küçük" önemli: dev adımlar vadiyi ıskalatır (learning rate kavramı). Ders 2'de bunu çalışan kodda göreceksin; formül türetmeyeceğiz, davranışını gözlemleyeceğiz.

## Alıştırmalar

1. 3Blue1Brown'un linear algebra serisinin ilk 4 bölümünü izle — animasyonlar, geometri sezgisini kelimelerden iyi kurar.
2. `dot`, `cosine`, `softmax` fonksiyonlarını kütüphanesiz yaz (yukarıdan bakmadan). Üç "kelime vektörü" uydur, benzerlik matrisi çıkar.
3. Temperature deneyi: `softmax_t`'yi 0.1 / 0.5 / 1.0 / 2.0 ile çalıştır, dağılımların değişimini yazdır. Journal'a bağla: "Claude'da temperature'ı düşürünce ne oluyor ve neden?"
4. Mini benzerlik arama: 5 cümle uydur, her birine elle 4-5 sayılık "özellik vektörü" ver (konu, ton...), bir sorgu vektörüyle cosine sıralaması yap. RAG'in iskeletini 30 satırda kurmuş oldun — Modül 07'de gerçek embedding'lerle aynısını yapacaksın.
