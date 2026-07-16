# AI Systems Engineer — Modül Bazlı Roadmap

> Bu roadmap, `AI_Systems_Engineer_Roadmap_2026_2028.md` dosyasının revize edilmiş halidir.
> Takvim yok — **modül bazlı ilerleme** var. Bir modülün exit criteria'sı sağlanınca sonrakine geçilir.

## Hedef

Şirketlerin gerçek problemlerini çözen AI sistemlerini **tasarlayan, kuran, deploy eden, izleyen ve güvence altına alan** bir mühendis olmak.

## Felsefe

Sertifika için değil, şunlar için optimize et:

- Building — sürekli bir şeyler inşa et
- Sistemleri anlamak
- Dokümantasyon okumak
- Proje ship'lemek
- Yazmak ve anlatmak
- Debug etmek

**Her modül bir projeyle biter. Proje bitmeden modül bitmez.**

---

## Modüller

### Modül 00 — Engineering Mindset & Setup

Profesyonel yazılım nasıl geliştirilir, geliştirme ortamı kurulumu, dokümantasyon okuma alışkanlığı.

- Kurulum: VS Code, Git, GitHub, Docker Desktop, Python (uv), Node.js, PostgreSQL, Redis
- Terminal & shell temelleri
- Dokümantasyon nasıl okunur
- **Proje:** Kişisel GitHub profili + portfolio reposu + günlük engineering journal

### Modül 01 — Python Foundations

- Syntax, veri yapıları, control flow
- OOP, typing, dataclasses
- Async/await
- File handling, error handling
- Testing (pytest)
- Packaging (uv, pyproject.toml)
- **Proje:** CLI tabanlı görev yöneticisi (testli, paketlenmiş)

### Modül 02 — SQL & Git

- SQL: joins, indexes, transactions, query optimization
- PostgreSQL pratiği
- Git: branching, pull requests, merge conflicts, rebase
- **Proje:** Kullanıcı ve doküman yöneten bir REST API (Python + PostgreSQL). Exit criteria: temiz kod, unit testler, dokümantasyon

### Modül 03 — Backend Engineering (FastAPI)

- FastAPI, REST tasarımı
- Authentication: JWT, OAuth
- Background workers
- WebSockets
- Logging & structured logs
- **Proje:** Enterprise document management API

### Modül 04 — Frontend (TypeScript, React, Next.js)

- HTML/CSS temelleri
- TypeScript
- React (hooks, state, component patterns)
- Next.js (App Router, server components)
- **Proje:** Backend'ine bağlanan dashboard

### Modül 05 — AI Foundations

- Linear algebra & probability temelleri
- Neural networks
- Transformers, attention, tokens, embeddings
- Context window, fine-tuning teorisi, quantization, MoE
- Okuma: Attention Is All You Need, Illustrated Transformer, Karpathy videoları
- **Proje:** Tiny transformer walkthrough — her bileşeni kendi cümlelerinle açıkla

### Modül 06 — LLM Engineering

- Prompt design, structured outputs
- Tool calling / function calling, JSON schemas
- MCP (Model Context Protocol)
- Agents & multi-agent systems
- **Evaluation (genişletildi):** eval dataset'leri, regression evals, LLM-as-judge
- Guardrails
- **Projeler:** AI meeting assistant, AI code reviewer, AI research assistant

### Modül 07 — Retrieval Systems (RAG)

- RAG mimarisi, chunking stratejileri
- Embeddings, vector databases
- Hybrid search, re-ranking
- RAG evaluation
- **Proje:** PDF'ler üzerinde enterprise knowledge assistant

### Modül 08 — Data Engineering

- ETL, pipelines
- Airflow kavramları
- PostgreSQL ileri seviye, Redis
- Object storage (S3)
- **Proje:** RAG sistemini besleyen günlük ingestion pipeline

### Modül 09 — Cloud & Deployment

- AWS: IAM, EC2, S3, RDS, ECS, Lambda, CloudWatch, VPC
- Docker (derinlemesine)
- Kubernetes temelleri
- **CI/CD (eklendi):** GitHub Actions ile test + build + deploy pipeline'ı
- **IaC (eklendi):** Terraform temelleri
- **Proje:** AI platformunu AWS'e CI/CD pipeline'ı ile deploy et

### Modül 10 — AI Security

- Threat modeling, secrets management
- Prompt injection, tool injection, RAG poisoning
- Model abuse, sandboxing
- AI red teaming
- Pratik: OWASP Top 10 for LLM, Garak, Microsoft PyRIT, PortSwigger AI Labs
- **Proje:** Önceki AI platformunu güvence altına al + security report yayınla

### Modül 11 — LLMOps & Observability *(yeni)*

- Tracing: Langfuse / LangSmith
- Production'da evaluation: online evals, A/B karşılaştırma
- Cost tracking & latency izleme
- Prompt versioning & deployment
- Alerting & degradation tespiti
- **Proje:** Bir AI uygulamana uçtan uca tracing + eval + cost dashboard ekle

### Modül 12 — Model Serving & Fine-tuning *(yeni)*

- Open-weight modeller (Llama, Qwen, Mistral ekosistemi)
- vLLM ile inference serving, batching, KV cache
- Prompt caching, streaming
- LoRA / QLoRA ile pratik fine-tuning
- Quantization pratiği (GGUF, AWQ)
- **Proje:** Bir open-weight modeli kendi verinle LoRA fine-tune et ve vLLM ile servis et

### Modül 13 — System Design

- Scalability, queues, event-driven architecture
- Caching, rate limiting
- Observability, multi-tenancy
- **Egzersizler (her birinin mimarisini çiz):** AI customer support, AI coding platform, AI HR assistant, AI banking copilot

### Modül 14 — Product Thinking

- Product discovery, UX
- Metrics & experimentation
- Cost optimization
- AI ürünlerinde evaluation
- **Proje:** 20 kullanıcıyla görüş, bir AI ürününü iyileştir

### Modül 15 — Portfolio

10 production-quality proje. Önerilenler:

1. AI CRM Agent
2. AI Sales Assistant
3. AI Recruiter
4. AI Financial Analyst
5. AI Customer Support
6. AI Document Intelligence
7. AI Security Scanner
8. AI Meeting Assistant
9. AI Research Agent
10. Multi-agent Workflow Builder

Her projede: README, architecture diagram, testler, deployment, demo video, lessons learned.

---

## Sürekli Alışkanlıklar

**Günlük:** kod yaz, dokümantasyon oku, engineering blog oku
**Haftalık:** bir feature ship'le, bir paper oku, bir yazı yaz
**Aylık:** bir public proje, bir architecture review

---

## Başarı Tanımı

Biri sana "işte iş problemimiz" dediğinde, onu çözen bir AI sistemini **tasarlayıp, kurup, deploy edip, izleyip, güvence altına alabiliyorsan** başarılısın.
