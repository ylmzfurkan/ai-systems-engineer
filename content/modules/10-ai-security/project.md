---
title: "Proje: Platformunu Güvenceye Al + Security Report"
checklist:
  - id: threat-model
    text: "AI platformun için yazılı threat model (varlıklar, aktörler, saldırı yüzeyleri, önlemler)"
  - id: attack
    text: "Kendi RAG/agent sistemine en az 5 farklı injection saldırısı denedin ve sonuçları kaydettin"
  - id: garak
    text: "Garak ve/veya PyRIT taraması çalıştırıldı, bulgular raporlandı"
  - id: fixes
    text: "En az 3 somut savunma uygulandı (girdi ayrıştırma, tool allowlist, çıktı filtreleme, onay katmanı...)"
  - id: owasp
    text: "OWASP LLM Top 10'un her maddesi için sistemindeki durum değerlendirildi"
  - id: report
    text: "Security report yayınlandı (repo'da SECURITY_REVIEW.md): bulgular → önlemler → kalan riskler"
---

# Proje: Platformunu Güvenceye Al

Kendi kurduğun sisteme saldır, sonra savun. PortSwigger'ın LLM laboratuvarlarıyla ısın, sonra kendi RAG asistanına indirect injection dene: dokümanların içine gizli talimat koy — asistan kanıyor mu?

Çıktı: profesyonel bir security report. Bu rapor, portfolyondaki en ayırt edici parçalardan olacak — çok az aday bunu yapabiliyor.
