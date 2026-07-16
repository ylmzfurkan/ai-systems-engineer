---
title: "Testing: pytest"
order: 8
summary: "pytest ile unit test yazmayı, fixture'ları ve test odaklı düşünmeyi öğren."
resources:
  - title: "pytest Documentation"
    url: "https://docs.pytest.org/en/stable/"
---

# Testing: pytest

Test edilmemiş kod, çalıştığı **iddia edilen** koddur. Profesyonel dünyada testsiz PR merge edilmez. Ayrıca AI ile kod yazdığın çağda testler daha da kritik: üretilen kodun doğruluğunu makineye kanıtlatmanın yolu testtir.

## Kurulum ve ilk test

```bash
uv add --dev pytest        # --dev: sadece geliştirme bağımlılığı
```

```python
# src/pricing.py
def calculate_cost(input_tokens: int, output_tokens: int) -> float:
    if input_tokens < 0 or output_tokens < 0:
        raise ValueError("Token sayısı negatif olamaz")
    return input_tokens * 0.000003 + output_tokens * 0.000015

# tests/test_pricing.py
import pytest
from src.pricing import calculate_cost

def test_calculates_basic_cost():
    assert calculate_cost(1000, 1000) == pytest.approx(0.018)

def test_zero_tokens_cost_nothing():
    assert calculate_cost(0, 0) == 0

def test_negative_tokens_raise():
    with pytest.raises(ValueError):
        calculate_cost(-1, 100)
```

```bash
uv run pytest              # tümünü çalıştır
uv run pytest -v           # ayrıntılı
uv run pytest -k negative  # adında "negative" geçenler
```

Kurallar: test dosyaları `test_*.py`, test fonksiyonları `test_*` ile başlar; pytest bunları otomatik bulur. Float karşılaştırmasında `pytest.approx` kullan.

## İyi test neyi test eder?

Her fonksiyon için üç kategori düşün:

1. **Happy path** — normal girdiyle beklenen çıktı.
2. **Edge case** — sınır değerler: boş liste, 0, çok büyük değer, Türkçe karakter.
3. **Hata durumu** — geçersiz girdide doğru exception fırlıyor mu?

Test adı, davranışı cümle gibi anlatsın: `test_calculates_basic_cost` ✓, `test_1` ✗.

## Parametrize — aynı testi çok girdiyle

```python
@pytest.mark.parametrize("word,expected", [
    ("kalem", True),
    ("", False),
    ("a" * 100, False),
])
def test_is_valid_word(word, expected):
    assert is_valid_word(word) == expected
```

## Fixture — test hazırlığını paylaşmak

```python
@pytest.fixture
def task_list():
    """Her teste temiz bir TaskList verir."""
    tl = TaskList(storage=MemoryStorage())
    tl.add("örnek görev")
    return tl

def test_complete_marks_done(task_list):     # parametre adı = fixture adı
    task_list.complete(0)
    assert task_list.pending() == []
```

Geçici dosya gereken testler için pytest'in hazır `tmp_path` fixture'ı var:

```python
def test_file_storage_persists(tmp_path):
    storage = FileStorage(tmp_path / "tasks.json")
    storage.save([{"title": "a"}])
    assert storage.load() == [{"title": "a"}]
```

Composition dersindeki tasarımın meyvesi burada: depolamayı soyutladığın için testte gerçek dosya sistemi yerine `MemoryStorage` verebiliyorsun. **Test edilebilirlik, iyi tasarımın yan ürünüdür.**

## Mock — dış dünyayı taklit etmek

API'ye gerçekten istek atan test yavaş, pahalı ve kırılgandır. Dış bağımlılık taklit edilir:

```python
def test_summary_uses_llm(monkeypatch):
    def fake_llm(prompt: str) -> str:
        return "sahte özet"
    monkeypatch.setattr("src.summarizer.call_llm", fake_llm)

    assert summarize("uzun metin") == "sahte özet"
```

Modül 06'da LLM uygulamalarını test etmenin daha gelişmiş yollarını (evals) göreceksin — temeli bu.

## Alıştırmalar

1. Task yöneticine test paketi yaz: her public metod için happy path + edge case + hata testi. Hedef: en az 10 test, hepsi yeşil.
2. `test_file_storage` yaz — `tmp_path` ile kaydet/yükle döngüsünü doğrula; bozuk JSON dosyası durumunu da test et.
3. **Kırmızı-yeşil deneyi:** Önce testi yaz (kırmızı), sonra geçirecek kodu yaz (yeşil). Bir sonraki eklemeyi bu sırayla yap ve journal'ına hissini not et.
