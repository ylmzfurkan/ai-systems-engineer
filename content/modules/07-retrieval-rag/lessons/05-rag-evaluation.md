---
title: "RAG Evaluation"
order: 5
summary: "Retrieval kalitesi ve cevap kalitesini ayrı ayrı ölç."
resources:
  - title: "Ragas Docs"
    url: "https://docs.ragas.io/"
  - title: "Hamel Husain — Your AI Product Needs Evals"
    url: "https://hamel.dev/blog/posts/evals/"
---

# RAG Evaluation

Dört derste bir dolu ayar düğmesi biriktirdin: chunk boyutu, overlap, embedding modeli, top-k, hybrid ağırlıkları, re-ranker... Hangi kombinasyon iyi? **Ölçmeden bilemezsin** — ve RAG'de ölçüm, Modül 06'daki eval disiplininin iki katmanlı özel halidir. Bu ders, modül projenin "deney tablosu" gereksiniminin altyapısı.

## İki katman, iki ayrı teşhis

Quiz'de kurduğun mantık şimdi sistemleşiyor: RAG = retrieval × generation ve uçtan uca tek skor, **hatanın yerini söylemez.**

```
Soru → [RETRIEVAL: doğru chunk'lar geldi mi?] → [GENERATION: gelen chunk'larla doğru cevap mı?]
         ölçüsü: recall@k, MRR                     ölçüsü: faithfulness, relevance
```

Teşhis akışı: retrieval skoru düşükse chunk'lama/embedding/aramaya dön (ders 2-4); retrieval iyi ama cevap kötüyse prompt'a ve modele bak (Modül 06). Katmanlı ölçüm = hızlı teşhis.

## Katman 1: Retrieval eval

### Dataset: (soru → doğru chunk'lar) eşleşmeleri

```python
RETRIEVAL_CASES = [
    {"question": "Yıllık izin kaç gün?",          "relevant_chunk_ids": [42]},
    {"question": "ERR_CONN_5432 hatası nedir?",    "relevant_chunk_ids": [107]},
    {"question": "İzin devri ve ücret kesintisi",  "relevant_chunk_ids": [42, 44, 91]},  # çok kaynaklı
]
```

Nasıl kurulur: 20-30 soru için doğru chunk'ları **elle işaretle** (sıkıcı ama bir kere; en sağlam yatırım). Hızlandırıcı hile: LLM'e chunk'lardan soru ürettir ("bu chunk'a cevabı olan doğal bir soru yaz") — sentetik çiftler; ama bir kısmını gözünle doğrula, çünkü sentetik sorular gerçek kullanıcı dilinden kolay olma eğilimindedir.

### Metrikler

```python
def recall_at_k(retrieved: list[int], relevant: list[int], k: int = 5) -> float:
    """İlgili chunk'ların ne kadarı ilk k sonuçta geldi?"""
    hits = len(set(retrieved[:k]) & set(relevant))
    return hits / len(relevant)

def mrr(retrieved: list[int], relevant: list[int]) -> float:
    """İlk isabetin sırasının tersi: 1. sırada = 1.0, 3. sırada = 0.33."""
    for rank, cid in enumerate(retrieved, start=1):
        if cid in relevant:
            return 1.0 / rank
    return 0.0
```

- **recall@k** ana metriğin: "cevap üretmek için gereken malzeme context'e girdi mi?" k'yı, generation'a verdiğin chunk sayısıyla aynı seç (top-5 veriyorsan recall@5 ölç).
- **MRR** sıralama kalitesini ölçer — re-ranker'ının (ders 4) kazancını gösteren metrik budur.

Retrieval eval'in en güzel yanı: **LLM'siz, saniyeler içinde, bedava** koşar. Chunk/arama deneylerini bu hızla tara; pahalı uçtan uca eval'i finalistlere sakla.

## Katman 2: Generation eval

Malzeme geldi; cevap dürüst ve yeterli mi? Üç soru, LLM-as-judge ile (Modül 06 ders 7'nin aynen uygulanışı — structured output'lu, boolean ölçütlü judge):

- **Faithfulness:** cevaptaki her iddia, verilen chunk'larca destekleniyor mu? (uydurma tespiti — enterprise RAG'in bir numaralı sözleşmesi)
- **Relevance:** cevap gerçekten sorulan soruyu mu cevaplıyor?
- **"Bilmiyorum" doğruluğu:** cevabı korpusta OLMAYAN sorularda sistem "dokümanlarda yok" diyebiliyor mu? Dataset'ine bilinçli olarak 5-10 cevapsız soru koy — halüsinasyon savunmanın (ders 1'deki system prompt sözleşmesi) testi budur.

Hazır çerçeve notu: Ragas gibi kütüphaneler bu metrikleri paketler. Önce kendi judge'ını elle kur (ne ölçtüğünü bil), sonra istersen çerçeveye geç — araç, anlayışın yerine geçmesin.

## Deney tablosu: modül projenin kalbi

Her değişiklik tek satır — bilimsel yöntem, README'de:

| # | Yapılandırma | recall@5 | MRR | faithful | Not |
|---|--------------|----------|-----|----------|-----|
| 1 | baseline: sabit 1000c chunk, sadece vektör | 0.62 | 0.51 | 17/20 | başlangıç |
| 2 | + yapı farkındalıklı chunk | 0.71 | 0.58 | 18/20 | ders 2 |
| 3 | + hybrid (RRF) | 0.79 | 0.63 | 18/20 | terim sorguları düzeldi |
| 4 | + re-ranker | 0.83 | 0.77 | 19/20 | MRR sıçradı — beklenen |

(Sayılar temsili — seninkiler farklı olacak; önemli olan **disiplin**: değişiklik → tüm eval → satır ekle. Modül 06'daki regression eval alışkanlığının RAG hali.)

İki pratik uyarı: değişiklikleri **tek tek** ekle (ikisini birden değiştirirsen kazancın kaynağını bilemezsin) ve eval setini **sabit tut** (set değişince satırlar karşılaştırılamaz olur; seti büyüttüysen eski yapılandırmaları yeniden koş).

## Production'a köprü

Bu modülde kurduğun offline eval, deploy öncesi kalite kapısıdır. Production'da soru dağılımı kayar, dokümanlar değişir, yeni hata türleri doğar — orada online eval devreye girer: kullanıcı geri bildirimi, örneklem üzerinde judge, kalite alarmları. O katman Modül 11'in işi; şimdilik şu alışkanlık yeter: **kullanıcının şikayet ettiği her soru, eval setine yeni bir vaka olarak girer.**

## Alıştırmalar

1. Retrieval eval setini kur: 25 soru (5'i sentetik olabilir, 5'i cevapsız), elle işaretlenmiş relevant chunk'lar. `recall@5` ve `MRR` hesaplayan koşucuyu yaz (LLM'siz, saniyeler içinde koşmalı).
2. Deney tablosunu doldur: baseline'dan başlayıp ders 2-4'teki tekniklerini **tek tek** ekleyerek en az 4 satır üret. En büyük kazancı hangi teknik getirdi? Beklentinle uyuştu mu?
3. Generation judge'ını kur: faithfulness + relevance + bilmiyorum-doğruluğu; 20 soruluk uçtan uca koşu. Cevapsız sorulardan kaçında sistem uydurdu? Uyduranları system prompt'u sıkılaştırarak düzeltmeyi dene ve yeniden ölç.
4. Modül projesini bitir: exit criteria'daki eval maddesi artık tamamen elinde — pipeline'ını koş, deney tablosunu README'ye koy, quiz'i çöz. Sonraki durak Modül 08: bu sistemi her gün kendi kendine beslenen bir organizmaya çevirmek.
