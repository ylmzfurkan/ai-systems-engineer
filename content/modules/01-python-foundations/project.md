---
title: "Proje: CLI Task Manager"
checklist:
  - id: package-structure
    text: "src/ düzeni + pyproject.toml + uv.lock ile paket yapısı kuruldu"
  - id: crud
    text: "add / list / complete / delete komutları çalışıyor"
  - id: persistence
    text: "Görevler JSON dosyasında kalıcı (atomik yazma ile)"
  - id: pydantic
    text: "Görev modeli Pydantic ile doğrulanıyor (boş başlık reddediliyor)"
  - id: tests
    text: "En az 10 pytest testi var ve hepsi geçiyor (happy path + edge + hata)"
  - id: quality
    text: "ruff check ve mypy temiz geçiyor"
  - id: cli-entry
    text: "project.scripts ile `tasks` komutu kurulup çalışıyor"
  - id: readme
    text: "README: açıklama, kurulum, kullanım, test bölümleri"
  - id: github
    text: "GitHub'a push'landı, portfolio README'sine eklendi"
---

# Proje: CLI Task Manager

Modül boyunca parça parça yazdığın task yöneticisini **bitmiş, paketlenmiş, testli bir ürüne** dönüştür. Bu, portfolyondaki ilk gerçek proje.

## Gereksinimler

Terminalden çalışan bir görev yöneticisi:

```bash
tasks add "FastAPI dersine başla" --tag learning
tasks list                # bekleyenler (id, başlık, tag, tarih)
tasks list --all          # tamamlananlar dahil
tasks complete 3
tasks delete 3
```

## Teknik zorunluluklar

- **Yapı:** `uv init --package` ile `src/` düzeni; mantık `models.py` / `storage.py` / `cli.py` olarak ayrılmış.
- **Model:** `Task` bir Pydantic modeli — boş başlık `ValidationError` üretmeli.
- **Depolama:** `Storage` soyutlaması: `MemoryStorage` (testler için) + `FileStorage` (JSON, atomik yazma). `TaskList` hangisi geldiğini bilmemeli (composition).
- **Testler:** `MemoryStorage` ile hızlı unit testler + `tmp_path` ile `FileStorage` testleri.
- **Hata yönetimi:** Olmayan id'de kullanıcıya anlamlı mesaj (traceback değil).

## Değerlendirme — kendine sor

1. Kodun herhangi bir satırını bir başkasına açıklayabilir misin?
2. `uv sync && uv run pytest` temiz bir makinede tek seferde çalışır mı?
3. Yeni bir depolama türü (örn. SQLite) eklemek kaç dosyaya dokunmayı gerektirir? (Cevap 1-2 olmalı; fazlaysa tasarımı gözden geçir.)

## Bitirince

- GitHub'a push'la, portfolio README'sindeki tabloya ekle.
- Journal'a "lessons learned" yaz: en çok neyi yanlış bilmişsin?
- Quiz'i çöz ve Modül 02'ye geç.
