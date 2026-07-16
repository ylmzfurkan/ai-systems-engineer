---
title: "Proje: Uçtan Uca Observability Katmanı"
checklist:
  - id: tracing
    text: "RAG asistanının her isteği Langfuse'da trace'leniyor (retrieval + generation span'leri ayrı)"
  - id: feedback
    text: "Arayüzde 👍/👎 geri bildirimi var ve trace'lere bağlanıyor"
  - id: judge
    text: "Günlük örneklem üzerinde LLM-as-judge skoru otomatik hesaplanıyor"
  - id: cost
    text: "İstek başına ve günlük toplam maliyet görülebiliyor; bir maliyet optimizasyonu yapıldı ve etkisi ölçüldü"
  - id: dashboard
    text: "Tek bakışta durum: hacim, hata, latency (p50/p95), maliyet, kalite skoru"
  - id: incident
    text: "Bilinçli bir bozulma yaratıp (kötü prompt) alarmın/skorun yakaladığını kanıtladın"
---

# Proje: Uçtan Uca Observability Katmanı

RAG asistanın şu an kara kutu. Bu projede onu camdan kutuya çevir: her istek izlenir, kalite skorlanır, maliyet görünür.

Bitiş testi şu senaryodur: prompt'u bilerek boz, deploy et — sistemin bunu **sana kullanıcıdan önce** haber vermesi gerekiyor. Veriyorsa modül tamam.
