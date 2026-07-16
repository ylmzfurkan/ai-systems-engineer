---
title: "Proje: Task Manager'ı PostgreSQL'e Taşı"
checklist:
  - id: schema
    text: "users ve tasks tabloları FK ilişkisiyle tasarlandı (schema.sql repo'da)"
  - id: storage
    text: "PostgresStorage sınıfı Storage soyutlamasını PostgreSQL ile implemente ediyor"
  - id: injection
    text: "Tüm sorgular parametreli — hiçbir yerde string birleştirme ile SQL yok"
  - id: reports
    text: "En az 3 raporlama sorgusu: kullanıcı başına görev sayısı, tamamlanma oranı, haftalık trend (JOIN + GROUP BY)"
  - id: explain
    text: "Bir sorgu EXPLAIN ANALYZE ile incelendi, bir index eklendi ve önce/sonra farkı README'ye yazıldı"
  - id: git-flow
    text: "Tüm geliştirme feature branch + PR akışıyla yapıldı; en az bir conflict bilinçli çıkarılıp çözüldü"
---

# Proje: Task Manager'ı PostgreSQL'e Taşı

Modül 01'deki CLI task manager'ın depolamasını JSON dosyasından PostgreSQL'e taşı. Composition sayesinde sadece yeni bir Storage sınıfı yazman gerekecek — iyi tasarımın ödülünü burada alacaksın.

Ek olarak çok kullanıcılı yap: görevler bir kullanıcıya ait olsun (foreign key). Raporlama komutları ekle (`tasks report`) — JOIN ve GROUP BY pratiği burada.

Tüm geliştirmeyi Git PR akışıyla yürüt: her özellik ayrı branch, kendi kendine code review, sonra merge.
