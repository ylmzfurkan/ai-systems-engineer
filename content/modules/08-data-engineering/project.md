---
title: "Proje: RAG'i Besleyen Günlük Ingestion Pipeline"
checklist:
  - id: source
    text: "En az 2 kaynaktan veri çekiliyor (örn. RSS/web + klasördeki dosyalar)"
  - id: idempotent
    text: "Pipeline idempotent: iki kez çalıştırmak duplicate chunk üretmiyor (içerik hash + upsert)"
  - id: schedule
    text: "Zamanlanmış çalışıyor (cron veya scheduler) ve her koşu loglanıyor"
  - id: storage
    text: "Ham dosyalar object storage'da (MinIO), işlenmiş chunk'lar pgvector'de"
  - id: failures
    text: "Hata senaryosu test edildi: kaynak erişilemezse pipeline kısmi ilerliyor ve raporluyor"
  - id: freshness
    text: "RAG asistanı dünkü pipeline verisine bugün cevap verebiliyor (uçtan uca kanıt)"
---

# Proje: RAG'i Besleyen Günlük Ingestion Pipeline

Modül 07'deki knowledge assistant'ın verisi şu an statik. Bu projede onu yaşayan bir sisteme çevir: her gün yeni içerik çekilir, işlenir, embedding'lenir ve aranabilir hale gelir.

En önemli mühendislik hedefi **idempotency**: pipeline çökerse yeniden çalıştırırsın ve hiçbir şey bozulmaz, hiçbir şey çiftlenmez. Bunu içerik hash'i + ON CONFLICT upsert ile kur.
