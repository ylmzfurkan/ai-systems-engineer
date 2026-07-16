---
title: "Fonksiyonlar ve Modüller"
order: 3
summary: "Fonksiyon tanımlama, argümanlar, scope, lambda ve kodu modüllere bölmek."
resources:
  - title: "Python Docs — Defining Functions"
    url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions"
---

# Fonksiyonlar ve Modüller

Fonksiyon, kodun yeniden kullanılabilir birimidir. İyi fonksiyon **tek iş yapar** ve adı o işi söyler.

## Temel tanım

```python
def calculate_cost(input_tokens: int, output_tokens: int) -> float:
    """API çağrısının dolar maliyetini hesaplar."""
    return input_tokens * 0.000003 + output_tokens * 0.000015

cost = calculate_cost(1000, 500)
```

- `"""docstring"""` — fonksiyonun ne yaptığını açıklar; editörler ve AI araçları bunu okur.
- Tip işaretlerini (`: int`, `-> float`) şimdiden alışkanlık yap; ayrıntısı typing dersinde.

## Argüman çeşitleri

```python
def create_user(name, role="viewer", *, active=True):
    ...

create_user("Furkan")                      # role varsayılan kalır
create_user("Furkan", role="admin")        # keyword argument — okunaklı
create_user("Furkan", active=False)        # * sonrası sadece keyword ile verilebilir
```

**Tuzak — mutable default:**

```python
def add_skill(skill, skills=[]):     # YANLIŞ: [] tüm çağrılar arasında paylaşılır!
    skills.append(skill)
    return skills

def add_skill(skill, skills=None):   # DOĞRU
    if skills is None:
        skills = []
    skills.append(skill)
    return skills
```

## *args ve **kwargs

Değişken sayıda argüman almak için:

```python
def log(*args, **kwargs):
    print("pozisyonel:", args)      # tuple
    print("keyword:", kwargs)       # dict

log("hata", "db", level="critical")
# pozisyonel: ('hata', 'db')
# keyword: {'level': 'critical'}
```

Bunları en çok başka fonksiyonlara argüman **aktarırken** göreceksin (`func(*args, **kwargs)`).

## Scope — değişkenler nerede yaşar

```python
counter = 0            # global scope

def increment():
    counter = 1        # bu YENİ bir yerel değişken, globali değiştirmez
```

Kural: fonksiyonlar dış dünyayı değiştirmek yerine **değer döndürsün**. Global değişken değiştirmek (mümkün olsa da) kodu takip edilmez yapar.

## Fonksiyonlar da birer değerdir

```python
def shout(text): return text.upper()
def whisper(text): return text.lower()

formatter = shout          # fonksiyonu değişkene ata
formatter("merhaba")       # "MERHABA"

# sorted'a "neye göre" bilgisini fonksiyon olarak veriyoruz:
users = [{"name": "A", "age": 30}, {"name": "B", "age": 25}]
sorted(users, key=lambda u: u["age"])    # lambda: tek satırlık isimsiz fonksiyon
```

Bu "fonksiyonu argüman olarak vermek" deseni, ileride tool calling ve callback'lerde sürekli karşına çıkacak.

## Modüller — kodu dosyalara bölmek

```python
# pricing.py
def calculate_cost(tokens: int) -> float:
    return tokens * 0.000015

# main.py
from pricing import calculate_cost
import pricing                    # alternatif: pricing.calculate_cost(...)
```

Bir klasörü paket yapmak ve standart kütüphaneyi kullanmak:

```python
import json                        # standart kütüphane
from pathlib import Path
from datetime import datetime, timedelta
```

Python'un standart kütüphanesi devasadır — bir şeye ihtiyacın olduğunda önce "python stdlib X" diye ara; çoğu zaman hazırdır.

## Alıştırmalar

1. **Token maliyet hesaplayıcı:** Model adı ve token sayılarını alıp maliyeti dönen fonksiyon yaz; model fiyatlarını dict'te tut, bilinmeyen modelde anlamlı hata mesajı ver.
2. **Tekrar eden kodu ayıkla:** Önceki derslerdeki alıştırmalarından birini aç, tekrar eden mantığı fonksiyonlara böl, ayrı bir modüle taşı ve import et.
3. **sorted + lambda:** `[{"name": ..., "grade": ...}]` listesini nota göre tersten sırala; sonra aynı işi `key` parametresine ayrı bir `def` fonksiyonu vererek yap.
