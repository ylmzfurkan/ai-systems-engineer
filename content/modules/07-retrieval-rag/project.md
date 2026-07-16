---
title: "Proje: Enterprise Knowledge Assistant"
checklist:
  - id: ingest
    text: "PDF ingestion pipeline: parse → chunk → embed → pgvector'e yaz"
  - id: query
    text: "Soru → retrieval → kaynaklı cevap akışı çalışıyor (cevapta chunk referansları var)"
  - id: hybrid
    text: "Hybrid search: vektör + keyword birleşimi, sadece-vektöre karşı ölçüldü"
  - id: eval
    text: "En az 20 soruluk eval seti; recall@5 ve faithfulness raporlanıyor"
  - id: api-ui
    text: "Modül 03 API'sine entegre: dokümanlarına soru sorma endpoint'i + basit arayüz"
  - id: citations
    text: "Cevaplar kaynak göstermeden iddia içermiyor; bilmiyorsa 'dokümanlarda yok' diyor"
---

# Proje: Enterprise Knowledge Assistant

Document Management API'ne RAG ekle: kullanıcı kendi PDF'lerini yükler, sonra onlara soru sorar. Cevaplar her zaman kaynak gösterir.

Kritik disiplin: eval setini İLK gün kur, her değişikliği (chunk boyutu, hybrid, re-ranking) skorla karşılaştır. README'de bir deney tablosu olsun: yapılandırma → recall@5 → faithfulness.
