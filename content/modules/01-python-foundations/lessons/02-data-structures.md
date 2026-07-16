---
title: "Veri Yapıları: List, Dict, Set, Tuple"
order: 2
summary: "Python'un yerleşik koleksiyonları ve comprehension'lar — günlük işin %80'i."
resources:
  - title: "Python Docs — Data Structures"
    url: "https://docs.python.org/3/tutorial/datastructures.html"
---

# Veri Yapıları

Gerçek programlar veri işler; veri de koleksiyonlarda yaşar. Python'un 4 yerleşik koleksiyonunu ve hangisinin ne zaman kullanılacağını öğreniyoruz.

## List — sıralı, değiştirilebilir

```python
skills = ["python", "sql"]
skills.append("docker")        # sona ekle
skills.insert(0, "git")        # başa ekle
skills.remove("sql")           # değere göre sil
last = skills.pop()            # sonuncuyu çıkar ve döndür
skills[0]                      # ilk eleman
skills[-1]                     # son eleman
skills[1:3]                    # slice — 1'den 3'e kadar (3 hariç)
len(skills)
sorted(skills)                 # yeni sıralı liste döner (orijinal değişmez)
skills.sort()                  # yerinde sıralar
```

## Dict — anahtar/değer, AI dünyasının temel taşı

API'lerden dönen JSON, model konfigürasyonları, tool çağrıları — hepsi dict'e benzer:

```python
user = {
    "name": "Furkan",
    "role": "engineer",
    "skills": ["python", "sql"],
}

user["name"]                   # "Furkan" — anahtar yoksa KeyError!
user.get("email")              # None — anahtar yoksa hata yerine None
user.get("email", "yok")       # varsayılan değer
user["email"] = "f@x.com"      # ekle/güncelle
"role" in user                 # True

for key, value in user.items():
    print(key, value)

user.keys()                    # anahtarlar
user.values()                  # değerler
```

## Tuple — sıralı, değiştirilemez

```python
point = (41.0, 29.0)           # oluşturduktan sonra değiştirilemez
lat, lon = point               # unpacking

# Fonksiyondan çoklu değer dönmenin standart yolu:
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([3, 1, 4])
```

## Set — benzersiz elemanlar, hızlı üyelik kontrolü

```python
tags = {"ai", "python", "ai"}   # {"ai", "python"} — tekrar yok
tags.add("ml")
"ai" in tags                    # True — list'ten çok daha hızlı (O(1))

a = {1, 2, 3}
b = {3, 4, 5}
a & b                           # {3}       kesişim
a | b                           # {1,2,3,4,5} birleşim
a - b                           # {1, 2}    fark
```

## Hangisini ne zaman?

| İhtiyaç | Yapı |
|---------|------|
| Sıralı, değişecek koleksiyon | `list` |
| İsimle erişilen alanlar (JSON benzeri) | `dict` |
| Değişmeyecek grup / çoklu dönüş değeri | `tuple` |
| Benzersizlik / hızlı "içinde mi?" kontrolü | `set` |

## Comprehension'lar — Pythonic dönüşüm

Bir koleksiyondan diğerini üretmenin kısa ve okunaklı yolu:

```python
numbers = [1, 2, 3, 4, 5]

squares = [n ** 2 for n in numbers]                # [1, 4, 9, 16, 25]
evens = [n for n in numbers if n % 2 == 0]          # [2, 4]
name_by_id = {u["id"]: u["name"] for u in users}    # dict comprehension
unique_tags = {t for post in posts for t in post["tags"]}  # set comprehension
```

Kural: comprehension tek satırda okunabiliyorsa kullan; iç içe ve karmaşıksa normal döngü yaz.

## İç içe veri — gerçek dünya

API cevapları genelde iç içe dict/list olur:

```python
response = {
    "model": "claude-sonnet-5",
    "usage": {"input_tokens": 120, "output_tokens": 456},
    "content": [
        {"type": "text", "text": "Merhaba!"},
    ],
}

tokens = response["usage"]["output_tokens"]
first_text = response["content"][0]["text"]
```

## Alıştırmalar

1. **Kelime sayacı:** Bir paragraf al, her kelimenin kaç kez geçtiğini dict'te say. (İpucu: `text.lower().split()` + `dict.get(word, 0) + 1`)
2. **Öğrenci notları:** `[{"name": "A", "grade": 85}, ...]` listesinden (a) ortalamayı hesapla, (b) 80 üstü öğrenci isimlerini comprehension ile çıkar, (c) isme göre nota erişen dict üret.
3. **Ortak beceri:** İki kişinin beceri listesi ver; set ile ortak, yalnızca birinde olan ve tüm becerileri bul.
