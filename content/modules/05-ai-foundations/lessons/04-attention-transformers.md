---
title: "Attention ve Transformer Mimarisi"
order: 4
summary: "Attention Is All You Need — modern AI'ın temel makinesi."
resources:
  - title: "The Illustrated Transformer"
    url: "https://jalammar.github.io/illustrated-transformer/"
  - title: "Attention Is All You Need (paper)"
    url: "https://arxiv.org/abs/1706.03762"
  - title: "Karpathy — Let's build GPT: from scratch"
    url: "https://www.youtube.com/watch?v=kCc8FmEb1nY"
---

# Attention ve Transformer Mimarisi

2017'deki "Attention Is All You Need" makalesi, bugün kullandığın her modern modelin (Claude, GPT, Llama, Gemini) atasıdır. Bu ders modülün zirvesi — ve modül projenin (tiny transformer) teorik haritası. Amaç: **her bileşenin neden orada olduğunu** anlatabilmek.

## Problem: sabit embedding bağlam bilmez

Geçen dersten devir aldığımız sorun: "banka" token'ının vektörü her cümlede aynı. Oysa anlam bağlamdan gelir. İhtiyaç: her token'ın vektörü, **cümledeki diğer token'lara bakarak** güncellenebilsin. İşte attention tam olarak budur: *token'ların birbirinden bilgi toplama mekanizması.*

## Self-attention: Query, Key, Value

Her token vektöründen, öğrenilmiş üç ayrı matrisle üç vektör türetilir:

- **Query (Q):** "ben ne arıyorum?" — token'ın sorusu
- **Key (K):** "bende ne var?" — token'ın etiketi
- **Value (V):** "alana vereceğim bilgi" — token'ın yükü

Kütüphane benzetmesi: Q = senin arama sorgun, K = kitapların sırt etiketi, V = kitapların içeriği. Sorgunu etiketlerle eşleştirir, tutan kitapların içeriğini toplarsın.

Mekanik (ders 1'in matematiği burada birleşiyor):

```python
# her token çifti için uyum skoru: dot product!
scores[i][j] = dot(Q[i], K[j]) / sqrt(d_k)     # ölçekleme: skorlar patlamasın

weights[i] = softmax(scores[i])                # skorlar → dağılım (toplam 1)

output[i] = sum(weights[i][j] * V[j] for j in tokens)   # ağırlıklı bilgi toplama
```

Cümle: *"Hayvan yoldan karşıya geçemedi çünkü **o** çok yorgundu."* — "o" token'ının Q'su, "hayvan"ın K'siyle yüksek skor üretir; softmax sonrası ağırlığın çoğu oraya gider; "o"nun yeni vektörü artık "hayvan"ın bilgisini taşır. **Sabit embedding'in bağlam sorunu çözüldü** — ve tüm mekanizma, öğrenilmiş matrislerle dot product + softmax'ten ibaret.

İki detay:

- **Causal mask:** GPT tarzı modellerde token, yalnızca **kendinden öncekilere** bakabilir (gelecek maskelenir) — çünkü görev "sıradakini tahmin"dir; cevabı görerek çalışamaz.
- **Positional encoding:** attention'ın sıra kavramı yoktur ("kedi köpeği kovaladı" = "köpek kediyi kovaladı" olurdu!). Çözüm: her pozisyonun bilgisi embedding'e eklenir.

## Multi-head: aynı anda farklı gözlükler

Tek attention hesabı, tek tür ilişki yakalar. Pratikte Q/K/V daha küçük boyutlu **paralel kafalara** bölünür (örn. 32 head): biri zamir-isim bağını, biri sözdizimini, biri konu bütünlüğünü öğrenir (bunlar eğitimde kendiliğinden uzmanlaşır). Çıktılar uç uca eklenip tek matristen geçirilir.

## Transformer bloğu: tam paket

```
girdi
  → LayerNorm → Multi-Head Attention → (+ girdi)    # residual bağlantı
  → LayerNorm → MLP                  → (+ önceki)   # residual
çıktı
```

- **MLP (feed-forward):** her token'a **bağımsız** uygulanan küçük ağ (ders 2'nin katmanları!). İş bölümü kabaca: attention token'lar arası bilgiyi **taşır**, MLP taşınan bilgiyi **işler** (bilginin çoğu burada depolanır).
- **Residual bağlantı** (`+ girdi`): katmanın çıktısına girdinin kendisi eklenir. Sezgi: her blok sıfırdan yazmaz, **düzeltme ekler**. Bu, gradyanın onlarca katman geriye sağlıklı akmasını sağlar — derin ağları eğitilebilir kılan numara.
- **LayerNorm:** vektörleri makul ölçekte tutar (eğitim stabilitesi).

Modelin tamamı:

```
token ID'ler → embedding + position
  → [Transformer bloğu] × N        (N: küçük modelde 12, büyükte 100+)
  → son LayerNorm → dil başlığı (vocab boyutunda logit'ler)
  → softmax → sonraki token dağılımı
```

Üretim (inference) bir döngüdür: dağılımdan token seç (temperature!), diziye ekle, tekrar çalıştır. Cevapların "token token akması"nın (Modül 03'teki SSE dersi) sebebi bu döngüdür — model gerçekten öyle üretir.

## Neden bu mimari kazandı?

Öncülü RNN'ler metni **sırayla** işlerdi: uzun metinde baş taraf unutulur, paralelleştirilemezdi. Transformer'da her token her token'a **tek adımda** bakar: uzun bağlam korunur ve tüm hesap GPU'da paralel koşar. "Ölçeklenebilirlik kazandı" — makalenin adı da iddianın kendisi: attention, yeterlidir.

Bugünün terimleriyle iki bağlantı: **context window** (Modül 03'ten beri duyduğun) attention'ın kapsama alanıdır — ve maliyeti dizide kabaca karesel büyür; uzun context'in pahalılığı buradandır. **KV cache** (Modül 12'de vLLM ile göreceksin): üretim döngüsünde önceki token'ların K/V'leri her adımda yeniden hesaplanmaz, saklanır — inference hızının anahtarı.

## Alıştırmalar

1. Illustrated Transformer'ı baştan sona oku (İngilizce ama görsel ağırlıklı) — bu dersin görselli versiyonu.
2. Attention'ı elle hesapla: 3 token'lık mini örnek kur (her vektör 4 sayı, Q=K=V=vektörün kendisi olsun), skorları/softmax'i/çıktıyı ders 1'deki fonksiyonlarınla hesapla. Hangi token nereye "baktı"?
3. Kavram testi (journal'a, bakmadan): Q/K/V'yi kütüphane benzetmesiyle anlat; residual bağlantı ne işe yarar; causal mask neden var? Takıldığın yer = tekrar okunacak yer.
4. Modül projesine başla: Karpathy'nin "Let's build GPT" videosunu aç, ilk bölümü (bigram modele kadar) kodu **kendin yazarak** takip et. Proje sayfasındaki checklist artık yol haritan.
