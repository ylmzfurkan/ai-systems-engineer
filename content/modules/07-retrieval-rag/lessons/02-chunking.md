---
title: "Chunking Stratejileri"
order: 2
summary: "Dokümanı nasıl bölersen öyle bulursun: boyut, örtüşme, yapı farkındalığı."
resources:
  - title: "Chunking Strategies for LLM Applications (Pinecone)"
    url: "https://www.pinecone.io/learn/chunking-strategies/"
  - title: "Anthropic — Contextual Retrieval"
    url: "https://www.anthropic.com/news/contextual-retrieval"
---

# Chunking Stratejileri

RAG kalitesinin en az konuşulan, en çok belirleyen kararı: **dokümanı nasıl böleceksin?** Embedding modeli ne kadar iyi olursa olsun, chunk'ın kendisi bozuksa (konu ortasından kesilmiş, bağlamsız, karışık) arama da cevap da bozulur. Kural: *nasıl bölersen, öyle bulursun.*

## Neden bölüyoruz — iki zıt baskı

- **Küçük chunk** → embedding'i net ve odaklı (tek konu = temiz vektör; quiz'deki "bulanık embedding" problemi yok), arama isabetli. Ama bağlam eksik: "Bu oran %20'dir" chunk'ı, neyin oranı olduğunu taşımıyorsa işe yaramaz.
- **Büyük chunk** → bağlam zengin. Ama embedding bulanıklaşır (çok konu = ortalama vektör), isabetsiz gelir ve context'i şişirir.

Chunking, bu iki baskı arasında **görevine göre** denge kurma sanatıdır. Evrensel doğru boyut yoktur; eval'le (ders 5) bulunan doğru boyut vardır.

## Stratejiler: basitten akıllıya

### 1. Sabit boyut + overlap (başlangıç noktası)

```python
def chunk_fixed(text: str, size: int = 1000, overlap: int = 200) -> list[str]:
    chunks = []
    start = 0
    while start < len(text):
        chunks.append(text[start : start + size])
        start += size - overlap                    # her chunk öncekinin sonunu tekrar eder
    return chunks
```

**Overlap** neden var: sabit kesim cümleyi/fikri ortadan bölebilir; örtüşme, sınırdaki bilginin en az bir chunk'ta bütün kalmasını sağlar. Tipik başlangıç: 500-1500 karakter chunk, %10-20 overlap. Kaba ama tahmin edilebilir — baseline olarak her zaman ölç.

### 2. Yapı farkındalıklı (çoğu zaman kazanan)

Dokümanların yapısı zaten anlamlı sınırlar içerir — kullan:

```python
def chunk_markdown(text: str, max_size: int = 1500) -> list[Chunk]:
    sections = split_by_headings(text)             # ## başlıklarından böl
    chunks = []
    for sec in sections:
        if len(sec.body) <= max_size:
            chunks.append(Chunk(text=sec.body, heading=sec.title))
        else:                                       # uzun bölümü paragraflardan böl
            for part in split_paragraphs(sec.body, max_size):
                chunks.append(Chunk(text=part, heading=sec.title))
    return chunks
```

Markdown'da başlıklar, sözleşmede maddeler, kodda fonksiyonlar (Modül 06 projesindeki code reviewer'ın chunk'ları!), HTML'de semantik etiketler (Modül 04'ün semantik HTML dersi burada geri ödüyor). Kural: **anlamlı sınır varken karakterden kesme.**

### 3. Bağlam zenginleştirme (production hilesi)

Chunk'ın en büyük düşmanı bağlamsızlıktır. İki etkili teknik:

**Metadata öne ekleme** — başlık zincirini chunk metnine göm:

```
[İK Yönetmeliği > İzinler > Yıllık İzin]
Çalışan, her tam yıl için 14 gün ücretli izne hak kazanır...
```

Hem embedding zenginleşir ("izin" sorusuna bu chunk artık çok daha yakın) hem model kaynağı bilir.

**Contextual retrieval (Anthropic tekniği)** — ingestion sırasında her chunk için LLM'e kısa bir bağlam cümlesi yazdır ("Bu parça, X şirketinin 2025 İK yönetmeliğinin yıllık izin bölümündendir") ve chunk'ın başına ekle. Ingestion maliyeti artar (bir kere ödenir), retrieval isabeti belirgin yükselir — makale, başarısız retrieval oranında ciddi düşüş raporlar.

## Metadata'yı ayrıca sakla

Chunk sadece metin değil, kayıttır:

```python
@dataclass
class Chunk:
    text: str
    source_doc_id: int        # hangi doküman (kaynak gösterme!)
    heading: str | None       # bölüm yolu
    position: int             # dokümandaki sıra (komşu chunk'ları getirebilmek için)
```

`position` küçümsenir ama değerlidir: cevap üretirken bulunan chunk'ın **komşularını** da getirmek (small-to-big deseni) — küçük chunk'la isabetli bul, geniş bağlamla cevapla — iki zıt baskıyı aynı anda gevşetir.

## PDF gerçeği

Modül projen PDF'lerle çalışacak; hazır ol: PDF, metin değil **sayfa görüntüsü formatıdır**. Parse (pypdf, pdfplumber gibi araçlarla) tablolarda, çok sütunlu düzenlerde, başlık/altbilgilerde bozulur. Pratik tavsiyeler: parse çıktısını mutlaka **gözünle incele** (çöp girdi = çöp RAG), tabloları ayrı ele almayı düşün, sayfa numarasını metadata'ya koy (kaynak gösterirken "sayfa 12" diyebilmek kullanıcı güveninin yarısıdır).

## Alıştırmalar

1. Üç strateji, tek doküman: uzun bir markdown dokümanına (örn. bir open-source projenin README'si) sabit boyut, yapı farkındalıklı ve metadata-önekli chunking uygula; aynı 5 soruda naive RAG'inle karşılaştır. Hangisi kazandı?
2. Boyut taraması: 300 / 800 / 2000 karakterlik chunk'larla aynı soru setini koş; isabet ve cevap kalitesini not et. "Evrensel doğru boyut yok" cümlesini veriye dönüştür.
3. PDF gerçeğiyle tanış: herhangi bir PDF raporu pypdf ile parse et, çıktıyı incele; bozulan en az 3 yeri (tablo, sütun karışması...) journal'a yapıştır.
4. Contextual retrieval mini denemesi: 10 chunk'a LLM'le bağlam cümlesi ürettir (Modül 06 API bilgin), önekle ve aramayı tekrarla. Maliyet (kaç token?) ve kazanç (isabet farkı) analizini yaz — bu, ders 5'teki deney tablosunun ilk satırı olacak.
