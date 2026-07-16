---
title: "Tokens ve Embeddings"
order: 3
summary: "Metin nasıl sayıya dönüşür: tokenization ve anlamın vektör hali."
resources:
  - title: "OpenAI Tokenizer (dene)"
    url: "https://platform.openai.com/tokenizer"
  - title: "Karpathy — Let's build the GPT Tokenizer"
    url: "https://www.youtube.com/watch?v=zduSFxRajkE"
---

# Tokens ve Embeddings

Neural network sayı yer, sayı üretir — peki "Merhaba dünya" nasıl sayı olur? İki adımda: metin → **token** (parça kimlikleri) → **embedding** (anlam vektörleri). Bu iki kavram; API faturandan context limitine, RAG'den "neden 'strawberry'deki r'leri sayamıyor"a kadar her günlük LLM sorusunun cevabıdır.

## Tokenization: metni parçalara bölmek

Token ≠ kelime, token ≠ harf. Ara bir şey: **sık geçen karakter dizileri**.

```
"Merhaba dünya, ben mühendisim."
→ ["Mer", "haba", " dünya", ",", " ben", " müh", "end", "isim", "."]     (temsili)
```

Standart algoritma **BPE** (Byte Pair Encoding) ve fikri zarif: karakterlerden başla, korpusta en sık geçen komşu çifti tek token'a birleştir, hedef sözlük boyutuna (~100 bin) ulaşana dek tekrarla. Sonuç: sık kelimeler ("the", " ve") tek token; nadir kelimeler parçalara bölünür. Her token'ın sözlükte bir **ID**'si vardır — modelin gördüğü şey bu ID dizisidir:

```
"Merhaba" → [28112, 4358]      # model "Merhaba" kelimesini hiç görmez, bu sayıları görür
```

### Mühendislik sonuçları

1. **Fatura ve limitler token'la sayılır.** "Context window 200K" = 200 bin token (~150 bin İngilizce kelime). API fiyatı token başınadır.
2. **Diller eşit değildir.** BPE sözlüğü ağırlıkla İngilizce korpustan öğrenilir; Türkçe metin, aynı içeriğin İngilizcesinden %30-80 **daha fazla token** tutabilir. Türkçe ürün kuran mühendis için doğrudan maliyet kalemi.
3. **Harf-içi görevler zordur.** Model "strawberry"yi harf harf değil `["str", "awberry"]` gibi görür — "kaç r var?" sorusunun tarihsel zorluğu tokenizasyondandır. Aynısı tersten yazma, karakter sayma işlerinde de geçerli.
4. **Sayılar tuhaf bölünür.** `12345` → `["123", "45"]` olabilir; aritmetik hatalarının bir kökeni de bu.

Bunu soyut bilme, **gör**: OpenAI tokenizer sayfasına Türkçe ve İngilizce aynı paragrafı yapıştır, sayıları karşılaştır.

## Embedding: ID'den anlama

Token ID'si anlamsız bir indekstir; 4358'in 4357'ye anlam yakınlığı yoktur. Anlam, **embedding katmanında** doğar: her token ID'si, öğrenilmiş dev bir tablodan kendi vektörünü çeker:

```
Embedding tablosu: [sözlük_boyutu × boyut]  örn. [100_000 × 4096]
token 4358  →  tablo[4358]  →  [0.12, -0.94, 0.33, ...]   (4096 sayı)
```

Bu tablo elle yazılmaz — eğitim sırasında **öğrenilir** (geçen dersin gradient descent'i bu tabloyu da günceller). Ve eğitimin zorunlu sonucu olarak: benzer bağlamlarda geçen token'ların vektörleri **yakınlaşır**. Ders 1'deki "kedi-köpek yakın, araba uzak" örneği, gerçek modellerde kendiliğinden ortaya çıkar. Klasik gösterim: `kral - erkek + kadın ≈ kraliçe` — anlam, vektör aritmetiğine yansır.

## İki tür embedding — karıştırma!

| | Token embedding | Sentence/document embedding |
|---|---|---|
| Ne | LLM'in **iç** ilk katmanı | Ayrı bir **embedding modelinin çıktısı** |
| Girdi | tek token | cümle/paragraf/doküman |
| Çıktı | token başına vektör | metnin tamamı için TEK vektör |
| Kullanım | modelin içinde | arama, RAG, kümeleme, öneri |

Modül 07'de RAG kurarken kullanacağın şey ikincisi: `embed("Kıdem tazminatı nasıl hesaplanır?")` → 1024 sayı; dokümanların vektörleriyle cosine similarity → en alakalılar. Ders 1'de elle uydurduğun "özellik vektörleri"nin öğrenilmiş, gerçek hali.

```python
# Modül 07'nin önizlemesi — kavramsal:
query_vec = embed("kıdem tazminatı hesabı")           # embedding modeli
scores = [(cosine(query_vec, d.vec), d) for d in docs] # ders 1'in cosine'ı!
best = sorted(scores, reverse=True)[:5]                # en alakalı 5 chunk
```

## Bir sonraki derse köprü

Elimizde artık token başına birer vektör var. Ama ciddi bir sorun kaldı: "banka" kelimesinin embedding'i, cümle "para yatırdım" da dese "nehir kenarında" da dese **aynıdır** — tablo sabittir, bağlamdan habersizdir. Vektörlere bağlamı işleyen mekanizma **attention**'dır: sıradaki ders, modern AI'ın kalbi.

## Alıştırmalar

1. Tokenizer sayfasında dene ve journal'a sayılarla yaz: (a) aynı paragrafın TR/EN token farkı, (b) "strawberry" ve "mühendislik" nasıl bölünüyor, (c) 5 basamaklı üç sayı nasıl bölünüyor.
2. Karpathy'nin tokenizer videosunun ilk 40 dakikasını izle; BPE'nin birleştirme döngüsünü kendi cümlelerinle anlat.
3. Mini BPE yaz (~30 satır): bir paragrafta en sık geçen karakter çiftini bul, birleştir, 10 kez tekrarla; sözlüğün evrimini yazdır. (Zor gelirse: sadece en sık çifti bulan fonksiyonla başla.)
4. Maliyet hesabı (gerçek mühendis işi): günde 1000 istek, istek başına ~2K token girdi + ~500 token çıktı varsay. Claude'un güncel fiyatlarıyla (docs.anthropic.com/pricing'e bak) aylık faturayı hesapla. Türkçe token şişmesini %40 eklersen fark ne?
