---
title: "OOP: Sınıflar ve Nesneler"
order: 4
summary: "Class, instance, inheritance ve composition — nesne yönelimli tasarımın temelleri."
resources:
  - title: "Python Docs — Classes"
    url: "https://docs.python.org/3/tutorial/classes.html"
  - title: "Real Python — OOP"
    url: "https://realpython.com/python3-object-oriented-programming/"
---

# OOP: Sınıflar ve Nesneler

Nesne yönelimli programlama (OOP), **veri + o veriyle çalışan davranışı** tek pakette toplar. Kullanacağın her framework (FastAPI, SQLAlchemy, Pydantic) sınıflar üzerine kurulu — OOP okuyamayan, framework dokümantasyonu okuyamaz.

## Class ve instance

```python
class Document:
    """Sistemdeki bir dokümanı temsil eder."""

    def __init__(self, title: str, content: str):
        self.title = title          # instance attribute
        self.content = content
        self.tags: list[str] = []

    def add_tag(self, tag: str) -> None:
        if tag not in self.tags:
            self.tags.append(tag)

    def word_count(self) -> int:
        return len(self.content.split())


doc = Document("RAG Notes", "Retrieval augmented generation ...")
doc.add_tag("ai")
print(doc.word_count())
```

- `__init__` — nesne oluşturulurken çalışan kurucu (constructor).
- `self` — metodun üzerinde çağrıldığı nesnenin kendisi. Her metodun ilk parametresi.
- `doc` bir **instance**: `Document` şablonundan üretilmiş somut nesne.

## Dunder metodlar — Python'un protokolleri

Çift alt çizgili metodlar, nesnenin yerleşik operasyonlara nasıl cevap vereceğini belirler:

```python
class Document:
    ...
    def __repr__(self) -> str:            # print() ve debugger'da görünüm
        return f"Document(title={self.title!r})"

    def __eq__(self, other) -> bool:      # == davranışı
        return isinstance(other, Document) and self.title == other.title

    def __len__(self) -> int:             # len(doc) çalışsın
        return len(self.content)
```

## Inheritance — kalıtım

```python
class SearchableDocument(Document):
    def __init__(self, title: str, content: str, embedding: list[float]):
        super().__init__(title, content)   # üst sınıfın kurucusunu çağır
        self.embedding = embedding

    def word_count(self) -> int:           # override — davranışı değiştir
        return super().word_count() + 0    # üst sınıf davranışına erişim: super()
```

`SearchableDocument`, `Document`'in tüm metodlarına sahiptir ve üstüne ekler/değiştirir.

## Composition — çoğu zaman daha iyi seçenek

Kalıtım "X bir Y'dir" (is-a) ilişkisi içindir. "X'in bir Y'si var" (has-a) ilişkisinde **composition** kullan:

```python
class VectorStore:
    def search(self, query: str) -> list[Document]: ...

class KnowledgeBase:
    def __init__(self, store: VectorStore):
        self.store = store                 # kalıtım değil, içinde barındırma

    def answer(self, question: str) -> str:
        docs = self.store.search(question)
        ...
```

Bu aynı zamanda **dependency injection**'ın temeli: `KnowledgeBase`, hangi `VectorStore` geldiğini bilmek zorunda değil — test ederken sahte (mock) bir store verebilirsin.

## Class attribute vs instance attribute

```python
class ApiClient:
    BASE_URL = "https://api.example.com"   # class attribute — tüm instance'lar paylaşır

    def __init__(self, api_key: str):
        self.api_key = api_key             # instance attribute — nesneye özel
```

## Ne zaman class, ne zaman fonksiyon?

- Sadece girdi → çıktı dönüşümü varsa: **fonksiyon** yeter.
- Birlikte yaşayan durum (state) + davranış varsa: **class**.
- Python'da her şeyi class yapmak zorunda değilsin — Java değil bu.

## Alıştırmalar

1. **Task yöneticisi çekirdeği:** `Task` (title, done, created_at) ve `TaskList` (add, complete, pending listesi) sınıflarını yaz. `__repr__` ekle. Bu, modül projenin çekirdeği olacak.
2. **Kalıtım pratiği:** `Task`'tan `RecurringTask` türet (interval alanı, complete edilince kendini ileri tarihe kopyalasın).
3. **Composition pratiği:** `TaskList`'e depolamayı soyutla: `MemoryStorage` sınıfı yaz, `TaskList(storage=MemoryStorage())` şeklinde ver. İleride `FileStorage` ile değiştirilebilir olsun.
