---
title: "Proje: Document Management Dashboard"
checklist:
  - id: auth-flow
    text: "Login sayfası: JWT alınıyor, saklanıyor, korumalı sayfalar yönlendiriyor"
  - id: doc-list
    text: "Doküman listesi: API'den çekiliyor; loading / error / boş durumları var"
  - id: upload
    text: "Doküman yükleme formu çalışıyor; background job durumu arayüzde görünüyor"
  - id: detail
    text: "Doküman detay sayfası (dinamik route)"
  - id: typescript
    text: "API cevapları tiplenmiş; strict mode açık, hata yok"
  - id: responsive
    text: "Mobilde ve masaüstünde düzgün görünüyor"
---

# Proje: Document Management Dashboard

Modül 03'te yazdığın Document Management API'ye bağlanan bir Next.js dashboard'u. Full-stack döngünü ilk kez kapatıyorsun: kendi backend'in + kendi frontend'in.

Login → doküman listesi → yükleme → detay akışının tamamı çalışmalı. Backend'i docker compose ile ayağa kaldırıp frontend'i ona bağla.
