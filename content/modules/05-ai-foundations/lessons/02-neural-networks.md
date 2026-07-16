---
title: "Neural Networks"
order: 2
summary: "Katmanlar, ağırlıklar, loss ve backpropagation — öğrenmenin mekaniği."
resources:
  - title: "3Blue1Brown — Neural Networks"
    url: "https://www.3blue1brown.com/topics/neural-networks"
  - title: "Karpathy — The spelled-out intro to neural networks (micrograd)"
    url: "https://www.youtube.com/watch?v=VMj-3S1tku0"
---

# Neural Networks

"Model eğitmek" ne demek? Bu derste kara kutuyu açıyoruz. Hedef: neural network'ün **ne olduğunu** (iç içe matris çarpımları) ve **nasıl öğrendiğini** (loss'u gradyanla azaltmak) kendi cümlelerinle anlatabilmek.

## Network = parametreli fonksiyon

Bütün gizem şu cümlede çözülür: neural network, **milyonlarca ayarlanabilir sayısı (parametre/ağırlık) olan dev bir fonksiyondur**. Girdi vektörü girer, çıktı vektörü çıkar; aradaki dönüşümü ağırlıklar belirler. "Eğitmek" = bu sayıları, fonksiyon istediğimiz işi yapana kadar ayarlamak.

Tek nöron:

```python
def neuron(inputs: list[float], weights: list[float], bias: float) -> float:
    z = dot(inputs, weights) + bias      # geçen dersin dot'ı!
    return max(0.0, z)                   # ReLU aktivasyonu
```

- `dot + bias`: girdilerin ağırlıklı toplamı — nöronun "görüşü".
- **ReLU** (`max(0, z)`): negatifi sıfırla, pozitifi geçir. Bu küçük **doğrusal olmayan** büküm kritik: o olmasa yüz katman üst üste koysan da toplam etki tek matris çarpımına eşdeğer kalırdı — ağ, karmaşık hiçbir şey öğrenemezdi.

**Katman** = aynı girdiye bakan nöronlar dizisi (yani matris çarpımı + aktivasyon). **Network** = katmanların zinciri:

```python
girdi (vektör) → [katman 1] → [katman 2] → ... → çıktı (vektör)
```

Buna **forward pass** denir. LLM'de de aynı: token vektörleri girer, katmanlardan geçer, sonda her token için logit'ler çıkar (geçen dersin softmax'ine giden sayılar).

## Loss: "ne kadar kötüyüm?"

Öğrenme için önce hatayı **tek sayıya** indirmek gerekir. Örnek görev — ev fiyat tahmini:

```python
def mse(predictions: list[float], targets: list[float]) -> float:
    return sum((p - t) ** 2 for p, t in zip(predictions, targets)) / len(targets)
```

Tahmin uzaksa loss büyük, isabetliyse küçük. LLM'lerde kullanılan **cross-entropy loss** aynı ruhtadır: "doğru token'a ne kadar düşük olasılık verdiysen o kadar ceza." Eğitim eğrilerinde gördüğün "loss düşüyor" grafiği, bu sayının zamanla azalmasıdır.

## Backpropagation + gradient descent: öğrenme döngüsü

Geçen dersin gradyanı şimdi işe koşuluyor. Eğitim, şu dört adımın milyonlarca tekrarıdır:

```python
for batch in data:
    predictions = model(batch.inputs)          # 1. forward: tahmin et
    loss = loss_fn(predictions, batch.targets) # 2. ölç
    gradients = backward(loss)                 # 3. backprop: her ağırlık için
                                               #    "hangi yöne oynat" hesabı
    for w, g in zip(weights, gradients):
        w -= learning_rate * g                 # 4. küçük adım at
```

**Backpropagation**, gradyanı çıktıdan girdiye doğru, zincir kuralıyla katman katman geriye taşıyan algoritmadır — "hatanın sorumluluğunu ağırlıklara paylaştırmak" diye düşün. Elle türetmeyeceksin; PyTorch bunu otomatik yapar (autograd). Senin işin davranışını tanımak:

- **learning_rate** çok büyük → loss zıplar, patlar (`NaN`). Çok küçük → eğitim sürünür. Doğru aralığı deneyle bulunur.
- Loss önce hızlı, sonra yavaş düşer — plato normaldir.
- Eğitim verisinde loss düşerken **görmediği** veride yükseliyorsa: **overfitting** (ezber). Bu yüzden veri, train/validation diye bölünür ve karar validation'a göre verilir.

## Elle hisset: PyTorch'suz mini eğitim

Tek parametreli "model" bile döngünün tamamını gösterir — `y = w * x` ilişkisini öğrenelim (gerçek w=3):

```python
data = [(1, 3), (2, 6), (3, 9), (4, 12)]
w, lr = 0.0, 0.01

for epoch in range(50):
    total_loss = 0.0
    for x, y in data:
        pred = w * x
        total_loss += (pred - y) ** 2
        grad = 2 * (pred - y) * x        # d(loss)/dw — tek satırlık zincir kuralı
        w -= lr * grad
    if epoch % 10 == 0:
        print(f"epoch {epoch}: w={w:.3f} loss={total_loss:.3f}")
# w, 3.0'a yakınsar; loss sıfıra iner
```

Bu 12 satır ile GPT eğitimi arasındaki fark **nicelikseldir**, nitel değil: 1 parametre yerine ~1 trilyon, çarpma yerine transformer, ama döngü aynı döngü.

## Ölçek meselesi

Modern LLM'ler bu döngüyü binlerce GPU'da, trilyonlarca token üzerinde, haftalarca çalıştırır. Buradan iki mühendislik gerçeği doğar: eğitim **pahalıdır** (bu yüzden herkes sıfırdan model eğitmez — hazır modelin üstüne fine-tuning yapılır, Modül 12) ve eğitim **verinin fonksiyonudur** (model, verisinde olmayanı öğrenemez; "çöp giren çöp çıkar" burada yasadır).

## Alıştırmalar

1. 3Blue1Brown neural network serisini izle (4 video) — özellikle backprop bölümündeki "sorumluluk paylaştırma" sezgisine odaklan.
2. Tek parametreli eğitimi çalıştır; `lr`'ı 0.001 / 0.01 / 0.1 / 1.0 yaparak loss'un davranışını izle. Patlama anını gör, journal'a yaz.
3. Modeli `y = w * x + b`'ye genişlet (iki parametre) ve `y = 3x + 5`'i öğret — b için gradyanı kendin çıkar (ipucu: `2 * (pred - y)`).
4. Zorlayıcı (istersen): Karpathy'nin micrograd videosunun ilk yarısını izle ve mini autograd fikrini kendi cümlelerinle journal'a anlat. Bu, modül projesinin (tiny transformer) ısınması.
