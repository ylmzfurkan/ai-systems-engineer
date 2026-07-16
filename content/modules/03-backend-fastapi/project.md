---
title: "Proje: Enterprise Document Management API"
checklist:
  - id: crud
    text: "Users ve documents için tam CRUD; PostgreSQL'de saklanıyor"
  - id: auth
    text: "Kayıt + login + JWT; korumalı endpoint'ler; şifreler bcrypt ile hash'li"
  - id: authz
    text: "Yetkilendirme: kullanıcı sadece kendi dokümanlarına erişebiliyor"
  - id: layers
    text: "Router / service / repository katman ayrımı net"
  - id: background
    text: "Doküman yüklenince background job çalışıyor (örn. kelime sayısı/özet çıkarımı)"
  - id: logging
    text: "Structured logging + global exception handler + request ID"
  - id: tests
    text: "httpx TestClient ile endpoint testleri (auth dahil, en az 15 test)"
  - id: docker
    text: "docker compose up ile API + PostgreSQL + Redis tek komutta ayağa kalkıyor"
---

# Proje: Enterprise Document Management API

Şirketlerin doküman yönetimi için kullanabileceği, kimlik doğrulamalı, çok kullanıcılı bir API. Bu proje Modül 04'te frontend, Modül 07'de RAG eklenerek büyüyecek — temeli sağlam at.

Uçtan uca akış: kullanıcı kaydolur → login olur → doküman yükler → background job dokümanı işler → kullanıcı kendi dokümanlarını listeler/arar. Başkasının dokümanına erişim 403 dönmeli — bunu test et.
