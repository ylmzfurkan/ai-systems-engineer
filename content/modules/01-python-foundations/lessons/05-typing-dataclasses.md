---
title: "Type Hints, Dataclasses ve Pydantic"
order: 5
summary: "Tipli Python yaz: type hints, dataclass ve veri doğrulama için Pydantic'e giriş."
resources:
  - title: "Python Docs — typing"
    url: "https://docs.python.org/3/library/typing.html"
  - title: "Pydantic Docs"
    url: "https://docs.pydantic.dev/latest/"
---

# Type Hints, Dataclasses ve Pydantic

Python tip zorunluluğu olmayan bir dil ama profesyonel Python **tipli yazılır**. Tipler; editör desteği, erken hata yakalama ve kodun kendi kendini dokümante etmesi demek. FastAPI ve Pydantic gibi araçlar tiplerin üzerine kurulmuştur — tipsiz Python ile modern AI backend'i yazılamaz.

## Type hints

```python
def summarize(text: str, max_words: int = 50) -> str:
    ...

name: str = "Furkan"
scores: list[int] = [85, 92]
config: dict[str, str] = {"model": "claude-sonnet-5"}
maybe_user: str | None = None          # ya str ya None (Optional)

def process(items: list[dict[str, int]]) -> tuple[int, int]:
    ...
```

Tipler çalışma zamanında **zorlanmaz** — Python yine de çalıştırır. Kontrolü statik analiz araçları yapar:

```bash
uv add --dev mypy
uv run mypy src/        # tip hatalarını raporlar
```

VS Code'da Pylance açıksa tip hatalarını yazarken görürsün.

## Dataclasses — veri taşıyan sınıflar için

`__init__`, `__repr__`, `__eq__` yazmaktan kurtar:

```python
from dataclasses import dataclass, field
from datetime import datetime

@dataclass
class Task:
    title: str
    done: bool = False
    tags: list[str] = field(default_factory=list)   # mutable default böyle verilir
    created_at: datetime = field(default_factory=datetime.now)

task = Task("RAG dersini bitir")
print(task)              # Task(title='RAG dersini bitir', done=False, ...)
task == Task("RAG dersini bitir")   # alan bazlı karşılaştırma çalışır
```

`@dataclass` bir **decorator** — sınıfı alıp güçlendirilmiş halini döndüren fonksiyon. Decorator'ları FastAPI'de (`@app.get(...)`) ve pytest'te sürekli kullanacaksın.

## Pydantic — doğrulayan veri modelleri

Dataclass tip **bildirir** ama denetlemez. Pydantic ise dışarıdan gelen veriyi (API isteği, LLM çıktısı, config dosyası) **doğrular**:

```python
from pydantic import BaseModel, Field, ValidationError

class UserCreate(BaseModel):
    name: str = Field(min_length=2)
    email: str
    age: int = Field(ge=18)            # greater or equal

# Dışarıdan gelen ham veri:
raw = {"name": "Furkan", "email": "f@x.com", "age": "27"}
user = UserCreate(**raw)               # "27" → 27 otomatik dönüştürülür
print(user.age + 1)                    # 28

try:
    UserCreate(name="F", email="x", age=15)
except ValidationError as e:
    print(e)                           # hangi alan neden geçersiz, tek tek söyler
```

Kural olarak:

- **İç veri** (kendi kodunun ürettiği): `dataclass` yeter.
- **Sınırdan geçen veri** (HTTP isteği, LLM çıktısı, dosyadan okunan config): `Pydantic`.

LLM'lerden structured output alırken de Pydantic modelleri kullanılır — Modül 06'da bu bağlantıyı kuracağız.

## JSON ↔ Pydantic

```python
user.model_dump()          # dict
user.model_dump_json()     # JSON string
UserCreate.model_validate_json('{"name": "A", "email": "a@x.com", "age": 30}')
```

## Alıştırmalar

1. Önceki dersteki `Task` sınıfını `@dataclass` ile yeniden yaz; `mypy` çalıştırıp temiz geçir.
2. **Config doğrulayıcı:** Uygulama ayarlarını (model adı, max_tokens 1–8192 arası, api_key boş olamaz) doğrulayan bir Pydantic `Settings` modeli yaz; geçersiz bir config'le `ValidationError` mesajını incele.
3. Bir dict listesini (`users_raw`) Pydantic modeline geçirip geçersiz kayıtları ayıklayan `parse_users(raw: list[dict]) -> tuple[list[User], list[str]]` fonksiyonu yaz — ikinci eleman hata mesajları olsun.
