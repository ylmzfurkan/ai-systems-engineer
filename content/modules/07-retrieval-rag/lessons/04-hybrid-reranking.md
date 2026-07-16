---
title: "Hybrid Search ve Re-ranking"
order: 4
summary: "Vektör + keyword aramayı birleştir, sonra re-ranker ile sırala."
resources:
  - title: "PostgreSQL — Full Text Search"
    url: "https://www.postgresql.org/docs/current/textsearch.html"
  - title: "Anthropic — Contextual Retrieval (hybrid + rerank bölümleri)"
    url: "https://www.anthropic.com/news/contextual-retrieval"
---

# Hybrid Search ve Re-ranking

Vektör araman çalışıyor — ama ders 1'deki üçüncü kırığı hatırla: "ERR_CONN_5432 hatası ne?" sorgusunda anlamsal benzerlik seni yarı yolda bırakır. Bu ders, production RAG'i demodan ayıran iki tekniği ekliyor: **hybrid search** (iki arama dünyasının birleşimi) ve **re-ranking** (pahalı ama isabetli son eleme).

## Vektörün kör noktası, keyword'ün gücü

İki arama paradigması, iki farklı güç:

| | Vektör (semantic) | Keyword (BM25 / full-text) |
|--|--|--|
| Bulur | anlamca benzer ("izin hakkı" ≈ "tatil günleri") | birebir geçen ("ERR_CONN_5432", "madde 4.2", ürün kodu) |
| Iskalar | nadir terimler, kodlar, özel adlar | eş anlamlılar, farklı ifade edilmiş aynı fikir |

Quiz'de gördüğün gibi ikisi **tamamlayıcıdır** — production sistemlerin çoğu ikisini birden koşar. Ve güzel haber: keyword tarafı da PostgreSQL'de hazır:

```sql
ALTER TABLE chunks ADD COLUMN tsv tsvector
    GENERATED ALWAYS AS (to_tsvector('simple', text)) STORED;
CREATE INDEX ON chunks USING gin (tsv);

-- keyword araması (ts_rank ile skorlu)
SELECT id, ts_rank(tsv, plainto_tsquery('simple', %s)) AS rank
FROM chunks
WHERE user_id = %s AND tsv @@ plainto_tsquery('simple', %s)
ORDER BY rank DESC LIMIT 20;
```

(Türkçe not: PostgreSQL'in yerleşik Türkçe stemmer'ı sınırlıdır; 'simple' + unaccent pratik bir başlangıçtır — mükemmel morfoloji değil, "kodu ve terimi birebir bul" işlevi hedeflenir.)

## Birleştirme: Reciprocal Rank Fusion (RRF)

İki aramanın skorları farklı ölçeklerdedir (cosine ∈ [0,1], ts_rank ∈ [0,∞)) — doğrudan toplanamaz. RRF, skoru değil **sırayı** kullanır:

```python
def rrf(result_lists: list[list[int]], k: int = 60) -> list[int]:
    """Her listede: chunk_id'ler sıralı. Skor = Σ 1/(k + sıra)."""
    scores: dict[int, float] = {}
    for results in result_lists:
        for rank, chunk_id in enumerate(results):
            scores[chunk_id] = scores.get(chunk_id, 0.0) + 1.0 / (k + rank + 1)
    return sorted(scores, key=scores.get, reverse=True)

merged = rrf([vector_ids, keyword_ids])[:20]
```

Sezgisi: iki listede de üstlerde olan chunk güçlü sinyaldir; tek listede zirvede olan da kaybolmaz. `k=60` standartlaşmış sabittir — kurcalamadan başla. Bu 10 satır, hybrid search'ün neredeyse tamamıdır.

## Re-ranking: pahalı ama isabetli son katman

Embedding araması neden "kaba"dır? **Bi-encoder** olduğu için: soru ve doküman **ayrı ayrı** vektörlenir, etkileşimleri yalnızca dot product'tır (hız için ödenen bedel). **Cross-encoder (re-ranker)** ise soru+chunk'ı **birlikte** okur — attention, ikisinin token'ları arasında çalışır (Modül 05, ders 4'ün mimarisi!) ve çok daha isabetli bir alaka skoru üretir. Bedeli: her (soru, chunk) çifti için ayrı model koşusu — bu yüzden tüm korpusa değil, yalnızca **aday listesine** uygulanır.

```
Hybrid arama:  1M chunk → en iyi ~50 aday      (ucuz, hızlı, kaba)
Re-ranker:     50 aday → en iyi 5              (pahalı, yavaş, isabetli)
```

```python
from sentence_transformers import CrossEncoder

reranker = CrossEncoder("BAAI/bge-reranker-v2-m3")      # çok dilli re-ranker

def rerank(question: str, candidates: list[FoundChunk], top_k: int = 5):
    scores = reranker.predict([(question, c.text) for c in candidates])
    ranked = sorted(zip(candidates, scores), key=lambda x: x[1], reverse=True)
    return [c for c, _ in ranked[:top_k]]
```

Huni zihniyeti (funnel) genel bir sistem tasarım desenidir: her katman biraz daha pahalı, biraz daha isabetli — Modül 13'te başka kılıklarda yine göreceksin.

## Tam pipeline

```python
async def retrieve(question: str, user_id: int) -> list[FoundChunk]:
    q_vec = await embed(question)
    vec_ids, kw_ids = await asyncio.gather(              # iki arama paralel (Modül 01!)
        repo.vector_search(q_vec, user_id, limit=20),
        repo.keyword_search(question, user_id, limit=20),
    )
    candidate_ids = rrf([vec_ids, kw_ids])[:50]
    candidates = repo.get_chunks(candidate_ids)
    return rerank(question, candidates, top_k=5)
```

Her aşama ayarlanabilir (20? 50? 5?) — ve işte bu yüzden **eval'siz ayar körlüktür** (ders 5). Anthropic'in contextual retrieval makalesindeki ölçüm zinciri örnek alınacak şablondur: her teknik (contextual chunks, hybrid, rerank) tek tek eklenip retrieval hatası ölçülür — toplamda hata oranında büyük kümülatif düşüş.

## Ne zaman hangisi? (pragmatik sıra)

1. Sadece vektör → çalışıyor mu? **Ölç.**
2. Kod/terim/ID sorguları ıskalanıyor → **hybrid ekle** (ucuz, hemen hemen her zaman kazandırır).
3. Adaylar geliyor ama sıralama kötü (doğru chunk 8. sırada, context'e girmiyor) → **re-ranker ekle.**
4. Hâlâ yetmiyor → chunk'lamaya geri dön (ders 2) — çoğu "arama" problemi aslında chunk problemidir.

## Alıştırmalar

1. Keyword aramayı ekle (tsvector + GIN index) ve sadece-vektörün ıskaladığı bir sorguda ("ERR_" kodu geçen bir chunk yerleştir) farkı göster.
2. RRF'yi yaz ve birleşik aramayı kur; üç sorgu tipinde (anlamsal / birebir terim / karışık) üç sistemi (vektör, keyword, hybrid) karşılaştıran mini tablo çıkar.
3. Re-ranker'ı ekle: hybrid'in top-50'sini bge-reranker'dan geçir. "Doğru chunk kaçıncı sırada?" metriğiyle (MRR'in gayriresmî hali) önce/sonra ölç.
4. Gecikme muhasebesi: her aşamanın süresini ölç (`time.perf_counter`) — embed, iki arama, RRF, rerank. Toplam kullanıcı deneyimini nereye harcıyorsun? p95'i düşünerek journal'a yaz (Modül 11'in latency dersine ısınma).
