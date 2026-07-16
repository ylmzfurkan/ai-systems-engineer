---
title: "Proje Yapısı ve Packaging (uv)"
order: 9
summary: "Profesyonel Python proje düzeni, pyproject.toml ve uv ile bağımlılık yönetimi."
resources:
  - title: "uv — Projects"
    url: "https://docs.astral.sh/uv/guides/projects/"
  - title: "Python Packaging User Guide"
    url: "https://packaging.python.org/en/latest/"
---

# Proje Yapısı ve Packaging

Kod yazmak ile **proje** kurmak farklı şeyler. Bu ders, herhangi bir Python projesini profesyonel standartta yapılandırmayı öğretir — bundan sonra kuracağın her projenin şablonu bu olacak.

## Standart proje düzeni

```
task-manager/
  pyproject.toml        # projenin kimliği + bağımlılıklar
  uv.lock               # kilitlenmiş tam sürümler (commit edilir)
  README.md
  .gitignore
  src/
    task_manager/       # asıl paket
      __init__.py
      models.py
      storage.py
      cli.py
  tests/
    test_models.py
    test_storage.py
```

- `src/` düzeni, paketin yanlışlıkla "bulunduğun klasörden" import edilmesini önler — endüstri standardı.
- `__init__.py`, klasörü Python paketi yapar.

## pyproject.toml

Projenin tek kaynak-of-truth dosyası:

```toml
[project]
name = "task-manager"
version = "0.1.0"
description = "CLI task manager"
requires-python = ">=3.12"
dependencies = [
    "pydantic>=2.0",
]

[dependency-groups]
dev = [
    "pytest>=8.0",
    "mypy>=1.0",
]

[project.scripts]
tasks = "task_manager.cli:main"     # `tasks` komutu olarak kurulur
```

## uv iş akışı

```bash
uv init --package task-manager   # src/ düzeniyle yeni proje
uv add pydantic                  # bağımlılık ekle (pyproject + lock güncellenir)
uv add --dev pytest mypy         # geliştirme bağımlılığı
uv remove pydantic               # kaldır
uv sync                          # lock dosyasından ortamı birebir kur
uv run pytest                    # proje ortamında komut çalıştır
uv run tasks add "ders çalış"    # project.scripts ile tanımlanan CLI
```

`uv.lock` neden önemli? `pyproject.toml` "pydantic 2 ve üstü" der; lock dosyası "tam olarak 2.9.2" der. Böylece 6 ay sonra veya başka makinede **birebir aynı** ortam kurulur. "Bende çalışıyordu"nun panzehiri.

## CLI giriş noktası

```python
# src/task_manager/cli.py
import argparse

def main() -> None:
    parser = argparse.ArgumentParser(prog="tasks")
    sub = parser.add_subparsers(dest="command", required=True)

    add_p = sub.add_parser("add", help="Yeni görev ekle")
    add_p.add_argument("title")

    sub.add_parser("list", help="Görevleri listele")

    args = parser.parse_args()
    if args.command == "add":
        ...
    elif args.command == "list":
        ...
```

## Kod kalitesi araçları

```bash
uv add --dev ruff
uv run ruff check .        # lint: hataları ve kötü desenleri bul
uv run ruff format .       # otomatik formatla (black uyumlu)
```

`ruff` + `mypy` + `pytest` üçlüsü, her projenin standart kalite kapısı. İleride bunları CI'da (GitHub Actions) otomatik çalıştıracaksın.

## README standardı

Her projenin README'sinde en az: ne yaptığı (1 paragraf), kurulum (`uv sync`), kullanım örneği, test çalıştırma (`uv run pytest`). Modül 15'teki portfolio standardının çekirdeği bu.

## Alıştırmalar

1. Task yöneticini bu düzene taşı: `uv init --package`, `src/` yapısı, `project.scripts` ile `tasks` komutu.
2. `ruff check` ve `mypy`'ı temiz geçir; bulduğu her sorunu anlayarak düzelt (otomatik düzeltmeden önce ne dediğini oku).
3. README'yi standarda göre yaz, repoyu GitHub'a push'la — bu, modül projesinin ta kendisi. Proje sekmesindeki checklist'e geç.
