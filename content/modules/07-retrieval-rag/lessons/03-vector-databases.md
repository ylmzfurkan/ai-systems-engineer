---
title: "Embeddings ve Vector Database'ler"
order: 3
summary: "pgvector ile anlamsal arama: index'ler, benzerlik metrikleri."
resources:
  - title: "pgvector"
    url: "https://github.com/pgvector/pgvector"
  - title: "Hugging Face — MTEB Leaderboard (embedding modelleri)"
    url: "https://huggingface.co/spaces/mteb/leaderboard"
---

# Embeddings ve Vector Database'ler

Chunk'ların hazır; şimdi onları **aranabilir** yapacağız. İyi haber: yeni bir veritabanı öğrenmene gerek yok — Modül 02'de öğrendiğin PostgreSQL, `pgvector` eklentisiyle tam teşekküllü bir vektör veritabanıdır ve çoğu production RAG için doğru ilk tercihtir.

## Embedding modeli seçimi

Embedding modeli (Modül 05, ders 3: metni anlam vektörüne çeviren ayrı model) seçerken üç eksen:

| Eksen | Soru | Not |
|-------|------|-----|
| Kalite | MTEB benchmark'ında retrieval skoru nasıl? | Kendi dilin kritik: **Türkçe içerik için çok dilli model şart** (örn. multilingual-e5, bge-m3 aileleri) |
| Boyut | 384 mü 1024 mü 3072 mi? | büyük boyut ≈ daha iyi ama daha çok disk/RAM ve daha yavaş arama |
| Konum | API mi lokal mi? | API kolay; lokal (sentence-transformers) veri dışarı çıkmaz + istek başı maliyet yok |

İki pazarlıksız kural: **sorgu ve dokümanları AYNI modelle embed et** (farklı modellerin uzayları karşılaştırılamaz) ve **modeli değiştirirsen her şeyi yeniden embed et** (Modül 08'deki pipeline'ın bir işi de bu olacak).

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("intfloat/multilingual-e5-large")   # lokal, çok dilli
vecs = model.encode(["passage: " + c.text for c in chunks])      # e5 ailesi prefix ister!
q_vec = model.encode("query: yıllık izin kaç gün?")              # sorguya farklı prefix
```

Detaya dikkat: bazı modeller sorgu/doküman için **farklı prefix** bekler — model kartını oku (Modül 00'ın dokümantasyon dersi, embedding dünyasında da geçerli).

## pgvector: SQL bilgin + vektörler

```sql
CREATE EXTENSION vector;

CREATE TABLE chunks (
    id          SERIAL PRIMARY KEY,
    document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    text        TEXT NOT NULL,
    heading     TEXT,
    position    INTEGER NOT NULL,
    embedding   vector(1024) NOT NULL          -- modelinin boyutuyla AYNI olmalı
);
```

Arama — `<=>` operatörü cosine mesafesi verir (1 - cosine similarity):

```sql
SELECT id, text, heading,
       1 - (embedding <=> %s::vector) AS similarity
FROM chunks
WHERE user_id = %s                             -- izolasyon: Modül 03'ün ownership dersi!
ORDER BY embedding <=> %s::vector
LIMIT 5;
```

İşte pgvector'ün asıl süper gücü bu satırlarda gizli: vektör araması ile **klasik SQL filtrelerini tek sorguda** birleştirmek. `WHERE user_id = ...`, tarih filtresi, doküman tipi, JOIN'ler — ayrı bir vektör DB'de bunlar dert, PostgreSQL'de doğal. Multi-tenant RAG'de (herkes SADECE kendi dokümanlarında arasın) bu, güvenlik gereksinimidir, optimizasyon değil.

## Index: HNSW

Index'siz arama her satırla tek tek karşılaştırır (Modül 02'deki Seq Scan'in vektör hali) — milyon chunk'ta yavaş. Çözüm **HNSW** (Hierarchical Navigable Small World):

```sql
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
```

Kavramsal model: vektörler arası "yakınlık grafiği" kurulur; arama, grafikte sıçrayarak yakın komşulara iner — her noktaya bakmadan. Bedeli iki yerde: (1) **yaklaşık** sonuç (ANN — approximate nearest neighbor): %100 değil ~%95+ isabet, pratikte kabul edilir; (2) yazma maliyeti ve bellek (Modül 02'deki "index bedava değil" dersi aynen geçerli). On binlerce chunk'ın altında index'e gerek yok — ölçmeden ekleme.

## Repository deseni: RAG'in veri katmanı

```python
class ChunkRepo:                                   # Modül 03'ün katman ayrımı
    def __init__(self, pool): self.pool = pool

    def upsert_document_chunks(self, doc_id: int, chunks: list[Chunk]) -> None:
        with self.pool.connection() as conn, conn.transaction():
            conn.execute("DELETE FROM chunks WHERE document_id = %s", (doc_id,))
            for i, c in enumerate(chunks):         # doküman güncellendi → eski chunk'lar gider
                conn.execute(
                    "INSERT INTO chunks (document_id, user_id, text, heading, position, embedding)"
                    " VALUES (%s, %s, %s, %s, %s, %s)",
                    (doc_id, c.user_id, c.text, c.heading, i, c.embedding),
                )

    def search(self, q_vec, user_id: int, top_k: int = 5) -> list[FoundChunk]:
        ...                                        # yukarıdaki SELECT
```

"Doküman güncellenince sil + yeniden ekle"yi **tek transaction'da** yapmak (Modül 02, ders 5) yarım durumda kalmayı önler — kullanıcı hiçbir an "yarısı eski yarısı yeni" bir dokümanla arama yapmaz.

## Diğer vektör DB'ler — harita

Qdrant, Weaviate, Milvus, Pinecone... Ne zaman düşünürsün: milyarlarca vektör, özel filtreleme/ölçekleme ihtiyaçları, yönetilen servis tercihi. Başlangıç kuralı basit: **zaten PostgreSQL'in var — pgvector'le başla; ölçtüğün bir sınıra çarpınca taşın.** (Modül 09 quiz'indeki Kubernetes cevabıyla aynı olgunluk.)

## Alıştırmalar

1. pgvector'ü kur (`pgvector/pgvector:pg16` Docker imajı işini görür), şemayı oluştur, ders 2'deki chunk'larını embed edip yükle.
2. Naive RAG'ini (ders 1) pgvector'e taşı: arama artık SQL'den. Aynı soru setinde davranış değişti mi?
3. İzolasyon testi: iki kullanıcı, farklı dokümanlar; A'nın sorusuna B'nin chunk'ının gelmediğini **testle kanıtla** (Modül 03'teki 403 testinin RAG kardeşi).
4. Ölçek + index deneyi: `generate_series` yardımıyla (Modül 02!) 100K sahte chunk üret, aramayı `EXPLAIN ANALYZE` ile ölç; HNSW index'i ekleyip tekrarla. Önce/sonra sürelerini journal'a yaz.
