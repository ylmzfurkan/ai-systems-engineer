---
title: "Proje: AI Platformunu AWS'e Deploy Et"
checklist:
  - id: terraform
    text: "Tüm AWS kaynakları Terraform ile tanımlı (elle tıklanarak kurulan hiçbir şey yok)"
  - id: containers
    text: "API + worker container olarak ECS'de (veya benzeri) çalışıyor; RDS + S3 bağlı"
  - id: cicd
    text: "GitHub Actions: PR'da test+lint, main'e merge'de otomatik build+deploy"
  - id: secrets
    text: "Secret'lar güvenli yönetiliyor (Actions secrets / SSM), repoda hiçbir credential yok"
  - id: monitoring
    text: "CloudWatch'ta log + en az 2 alarm (hata oranı, billing)"
  - id: writeup
    text: "README'de mimari diyagram + 'nasıl deploy edilir' bölümü"
---

# Proje: AI Platformunu AWS'e Deploy Et

Modül 03–08'de kurduğun sistemi (API + RAG + pipeline) internete çıkar. Kural: **her şey kodda** — Terraform tanımlar, GitHub Actions deploy eder, sen sadece PR merge'lersin.

Maliyet uyarısı: free tier'ı kullan, işin bitince `terraform destroy` çalıştır, ilk gün billing alarmı kur.
