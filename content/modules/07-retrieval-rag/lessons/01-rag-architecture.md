---
title: "RAG Mimarisi"
order: 1
summary: "Neden RAG? Ingest → retrieve → augment → generate hattı."
resources:
  - title: "Anthropic — Contextual Retrieval (giriş bölümü)"
    url: "https://www.anthropic.com/news/contextual-retrieval"
  - title: "pgvector"
    url: "https://github.com/pgvector/pgvector"
---

# RAG Mimarisi

Modül 05'te kilit cümleyi kurmuştun: *"Modele şirket verisini öğretmenin gerçek çözümü çoğunlukla ağırlıkları değiştirmek değil, doğru bilgiyi context'e getirmektir."* RAG (Retrieval-Augmented Generation) o cümlenin sistemleşmiş hali — ve enterprise AI'ın bir numaralı iş yükü. "Dokümanlarımızla konuşan asistan" isteği, önümüzdeki yıllarda en çok kuracağın sistem olacak.

## RAG'in çözdüğü üç problem

1. **Özel veri:** model, şirketinin el kitabını, sözleşmelerini, wiki'sini görmedi — pretraining verisi geneldi (Modül 05).
2. **Güncellik:** modelin bilgisi cutoff'ta dondu; şirket dokümanı dün değişti. RAG'de dokümanı güncellersin, yeniden eğitim yok.
3. **Kaynak gösterme:** "bunu nereden biliyorsun?" sorusuna fine-tuned model cevap veremez; RAG her iddiaya doküman referansı iliştirir (Modül 14'te göreceğin güven/UX meselesinin de temeli).

## Büyük resim: iki ayrı hat

```
INGESTION (hazırlık — dokümanlar değiştikçe):
  doküman → parse → CHUNK'lara böl → her chunk'ı EMBED et → vektör DB'ye yaz

QUERY (her soruda — milisaniyeler):
  soru → embed → benzerlik araması (top-k chunk) → prompt'a yerleştir → LLM cevabı + kaynaklar
```

Bu ayrımı kavramak, RAG'i kavramaktır: **ingestion** ağır ve seyrek çalışır (Modül 08'de pipeline'ını kuracaksın), **query** hafif ve sürekli. İkisinin tek buluşma noktası vektör veritabanıdır.

## Query hattını yakından oku

```python
async def answer(question: str, user_id: int) -> Answer:
    q_vec = await embed(question)                        # 1. soruyu vektörle (Modül 05, ders 3!)

    chunks = await store.search(                          # 2. en benzer k chunk'ı getir
        vector=q_vec, user_id=user_id, top_k=5,          #    (cosine similarity — ders 1'in dot'u)
    )

    context = "\n\n".join(                                # 3. context'i kur — kaynak ID'li
        f"<chunk id='{c.id}' source='{c.source}'>{c.text}</chunk>" for c in chunks
    )
    response = client.messages.create(                    # 4. generate
        model="claude-opus-4-8", max_tokens=2048,
        system=RAG_SYSTEM_PROMPT,
        messages=[{"role": "user",
                   "content": f"<documents>{context}</documents>\n\nSoru: {question}"}],
    )
    return parse_answer_with_citations(response)          # 5. kaynaklı cevap (structured output!)
```

RAG system prompt'unun çekirdek sözleşmesi:

```
Soruları SADECE <documents> içindeki bilgiyle cevapla.
Her iddiaya chunk id'siyle kaynak göster.
Cevap dokümanlarda yoksa "Bu bilgi dokümanlarda bulunmuyor" de — asla uydurma.
```

Bu üç cümle, halüsinasyona karşı ana savunmadır (Modül 06'nın guardrail zihniyeti) — ve "faithfulness" eval'inin (ders 5) test edeceği sözleşmedir.

## RAG vs alternatifleri: karar tablosu

| İhtiyaç | Doğru araç | Neden |
|---------|-----------|-------|
| Değişen/büyük bilgi tabanı, kaynak zorunlu | **RAG** | güncellenebilir, izlenebilir, ölçeklenir |
| Bilgi küçük ve sabit (< birkaç yüz sayfa) | **Uzun context** — hepsini prompt'a koy | RAG karmaşıklığı bedava değil; sığıyorsa koy (prompt caching ile maliyeti de düşer — Modül 11) |
| Davranış/stil/format öğretmek | **Fine-tuning** (Modül 12) | bilgi değil davranış — Modül 05'in ayrımı |
| Güncel dünya bilgisi | **Web search tool** | senin verinde olmayan şey retrieval'la gelmez |

Sık hibrit: RAG + fine-tuning birlikte (bilgi RAG'den, üslup fine-tune'dan) ve RAG + uzun context (top-50 chunk getir, hepsini geniş pencereye koy — re-ranking dersinde inceltilecek).

## Nerede kırılır? (modülün yol haritası)

RAG demosu bir günde kurulur; production RAG'i aylarca ayarlanır. Kırılma noktaları ve bu modüldeki adresleri:

1. **Chunk'lama kötüyse** doğru bilgi bulunamaz → ders 2
2. **Embedding/arama zayıfsa** alakasız chunk gelir → ders 3
3. **Tam eşleşme gereken sorgular** (kod, ID) vektörle ıskalar → ders 4 (hybrid + re-ranking)
4. **Ölçemiyorsan** hangisinin kırıldığını bilemezsin → ders 5 (eval — Modül 06'nın disiplini RAG'e uyarlanır)

## Alıştırmalar

1. Mimarını çiz (elle/Excalidraw): ingestion ve query hatlarını, bileşenleri ve veri akışını göster. Bu çizim modül projenin README'sine girecek — Modül 13'ün "her mimariyi çiz" alışkanlığı şimdiden başlıyor.
2. Naive RAG'i 50 satırda kur: 5-10 paragraflık küçük bir metin seti al, paragraf başına chunk yap, embedding'le (API ya da lokal model), soru sor, en benzer 3 paragrafı prompt'a koy, cevap al. Vektör DB yok, kütüphane yok — mekanizmayı çıplak gör (Modül 05 ders 3'ün alıştırması gerçek embeddingle buluşuyor).
3. Sınırları bizzat yaşa: naive sistemine (a) dokümanlarda olmayan bir soru, (b) iki dokümanın sentezini gerektiren bir soru, (c) tam terim eşleşmesi gereken bir soru sor. Hangileri kırıldı? Journal'a not et — modülün kalan dersleri bu kırıkların tamiri.
4. Karar pratiği: "500 sayfalık İK yönetmeliği için asistan" ve "günde 100 yeni doküman alan hukuk arşivi" senaryolarında RAG mı uzun context mi? Gerekçeli kısa cevap yaz.
