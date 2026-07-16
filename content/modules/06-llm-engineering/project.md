---
title: "Proje Seti: Meeting Assistant + Code Reviewer + Research Assistant"
checklist:
  - id: meeting
    text: "AI Meeting Assistant: transkript → structured output (kararlar, aksiyonlar, sahipler) + Pydantic doğrulama"
  - id: reviewer
    text: "AI Code Reviewer: diff alıp tool calling ile dosya okuyarak yorum üreten araç"
  - id: research
    text: "AI Research Assistant: agent döngüsü + en az 2 tool (arama, not alma) + MCP server olarak da sunulmuş"
  - id: evals
    text: "Her üç projede eval seti var (en az 10'ar vaka) ve eval script'i tek komutla çalışıyor"
  - id: guardrails
    text: "En az birinde girdi/çıktı guardrail katmanı ve kapsam dışı red davranışı"
  - id: writeup
    text: "Üçü için de README + 'ne öğrendim' notu; portfolio tablosuna eklendi"
---

# Proje Seti: Üç LLM Uygulaması

Bu modülün projesi üçlü bir set — her biri farklı bir temel beceriyi kanıtlar:

1. **AI Meeting Assistant** → structured outputs: transkriptten kararlar/aksiyonlar/sahipler çıkar, Pydantic ile doğrula.
2. **AI Code Reviewer** → tool calling: git diff'i al, gerekirse dosyaları tool'la oku, satır bazlı yorum üret.
3. **AI Research Assistant** → agent + MCP: soruyu al, araçlarla araştır, kaynaklı rapor yaz.

Üçünde de eval zorunlu: "çalışıyor gibi" değil, "36 vakanın 33'ünde doğru" diyebilmelisin.
