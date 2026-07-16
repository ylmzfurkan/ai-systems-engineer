---
title: "Hata Yönetimi ve Dosya İşlemleri"
order: 6
summary: "Exception'ları doğru yakala, dosya ve JSON ile güvenle çalış."
resources:
  - title: "Python Docs — Errors and Exceptions"
    url: "https://docs.python.org/3/tutorial/errors.html"
  - title: "Python Docs — pathlib"
    url: "https://docs.python.org/3/library/pathlib.html"
---

# Hata Yönetimi ve Dosya İşlemleri

Production kodu, "her şey yolunda" senaryosu kadar **her şeyin ters gittiği** senaryoyu da yönetir. API düşer, dosya bulunamaz, JSON bozuk gelir — sistemin bunlara cevabı tasarım kararıdır.

## try / except

```python
import json

try:
    with open("config.json") as f:
        config = json.load(f)
except FileNotFoundError:
    print("config.json yok, varsayılanlar kullanılıyor")
    config = {}
except json.JSONDecodeError as e:
    raise SystemExit(f"config.json bozuk: {e}")   # düzeltilmeden devam edilemez
```

Kurallar:

- **Spesifik exception yakala.** Çıplak `except:` veya `except Exception:` hataları yutar ve debug'ı imkânsızlaştırır.
- **Yönetemeyeceğin hatayı yakalama.** Yakalayıp anlamlı bir şey yapamıyorsan bırak yukarı fırlasın — üst katman ya da global handler ilgilenir.
- `else` (hata olmazsa) ve `finally` (her durumda, temizlik için) blokları da vardır.

## Kendi exception'ların

Uygulamana özel hata sınıfları, çağıran kodun hataları ayırt etmesini sağlar:

```python
class TaskNotFoundError(Exception):
    """İstenen task mevcut değil."""

def get_task(task_id: int) -> Task:
    task = storage.find(task_id)
    if task is None:
        raise TaskNotFoundError(f"Task {task_id} bulunamadı")
    return task
```

`raise` ile hata fırlatılır; mesaj her zaman **bağlam** içersin (hangi id, hangi dosya).

## Dosya işlemleri — pathlib ile

Modern Python'da dosya yolları string değil `Path` nesnesidir:

```python
from pathlib import Path

data_dir = Path("data")
data_dir.mkdir(exist_ok=True)            # klasör oluştur

file = data_dir / "notes.txt"            # / operatörü path birleştirir
file.write_text("merhaba", encoding="utf-8")
content = file.read_text(encoding="utf-8")

file.exists()                            # var mı?
file.suffix                              # ".txt"
list(data_dir.glob("*.md"))              # desenle dosya bul
```

Büyük dosyaları satır satır okumak (belleğe tamamını almadan):

```python
with open("big.log") as f:      # with: dosyanın kapanmasını garantiler
    for line in f:
        process(line)
```

## JSON — veri alışverişinin ortak dili

```python
import json
from pathlib import Path

tasks = [{"title": "ders", "done": False}]

# Yazma
Path("tasks.json").write_text(
    json.dumps(tasks, ensure_ascii=False, indent=2), encoding="utf-8"
)

# Okuma
tasks = json.loads(Path("tasks.json").read_text(encoding="utf-8"))
```

`ensure_ascii=False` Türkçe karakterlerin okunabilir yazılmasını sağlar.

## Desen: güvenli kaydetme

Dosyaya yazarken süreç yarıda kesilirse dosya bozulur. Production deseni — önce geçici dosyaya yaz, sonra atomik taşı:

```python
import os

def save_json(path: Path, data) -> None:
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp, path)      # atomik — ya eski dosya ya yeni, asla yarım değil
```

## Alıştırmalar

1. **Dayanıklı config yükleyici:** `load_config(path)` yaz — dosya yoksa varsayılan dönsün, JSON bozuksa kendi `ConfigError`'ınla anlamlı mesaj fırlatsın. Her iki durumu elle test et.
2. **Task kalıcılığı:** Önceki dersteki `TaskList`'e `FileStorage` ekle: task'lar JSON dosyasına kaydedilsin ve yüklenip geri gelsin. Atomik yazma desenini kullan.
3. **Log analizi:** Birkaç yüz satırlık sahte bir log dosyası üret (döngüyle), sonra satır satır okuyup "ERROR" içeren satırları sayan ve ayrı dosyaya yazan script yaz.
