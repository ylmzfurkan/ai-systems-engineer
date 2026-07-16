---
title: "Python Temelleri: Syntax, Tipler, Control Flow"
order: 1
summary: "Python'un temel yapı taşları: değişkenler, tipler, koşullar ve döngüler."
resources:
  - title: "Python Official Tutorial"
    url: "https://docs.python.org/3/tutorial/"
  - title: "Real Python — Basics"
    url: "https://realpython.com/learning-paths/python-basics/"
---

# Python Temelleri

Python, AI ekosisteminin ana dili. Bu derste dilin temel yapı taşlarını hızlıca ama sağlam kuruyoruz. Her örneği **kendin yazıp çalıştır** — okumak öğrenmek değildir.

## Çalıştırma

```bash
uv init python-practice && cd python-practice
uv run python          # interaktif REPL (çıkış: exit())
uv run python main.py  # dosya çalıştır
```

## Değişkenler ve temel tipler

Python dinamik tiplidir — tip belirtmezsin ama her değerin tipi vardır:

```python
name = "Furkan"        # str
age = 27               # int
height = 1.80          # float
is_engineer = True     # bool
nothing = None         # NoneType — "değer yok"

print(type(name))      # <class 'str'>
```

## String işlemleri

```python
greeting = f"Merhaba {name}, yaş: {age}"   # f-string — her zaman bunu kullan

s = "AI Systems Engineer"
s.lower()              # "ai systems engineer"
s.split(" ")           # ["AI", "Systems", "Engineer"]
s.replace("AI", "ML")  # "ML Systems Engineer"
s.strip()              # baş/son boşlukları temizle
"Engineer" in s        # True — içerik kontrolü
len(s)                 # 20
s[0:2]                 # "AI" — slicing: [başlangıç:bitiş]
```

## Koşullar

```python
score = 85

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
else:
    grade = "C"

# Ternary — tek satırlık if
status = "geçti" if score >= 60 else "kaldı"
```

Python'da blok yapısı **girinti** (indentation) ile kurulur — süslü parantez yok. 4 boşluk standarttır.

### Truthiness

Python'da her değerin bir doğruluk karşılığı vardır: boş string, boş liste, `0` ve `None` → `False` sayılır.

```python
items = []
if not items:
    print("liste boş")

# Yaygın desen: None kontrolü
result = fetch_user()   # None dönebilir
if result is None:      # None kontrolünde == değil `is` kullan
    print("bulunamadı")
```

## Döngüler

```python
# for — bir koleksiyonun üzerinde gezinmek
for i in range(5):          # 0, 1, 2, 3, 4
    print(i)

skills = ["python", "sql", "docker"]
for skill in skills:
    print(skill)

# index de lazımsa: enumerate
for i, skill in enumerate(skills):
    print(f"{i}: {skill}")

# while — koşul sağlandıkça
attempts = 0
while attempts < 3:
    attempts += 1

# break: döngüden çık, continue: sonraki tura atla
for skill in skills:
    if skill == "sql":
        continue
    print(skill)
```

## Input/Output

```python
name = input("Adın: ")       # kullanıcıdan oku (her zaman str döner)
count = int(input("Sayı: ")) # dönüştürmen gerekir
print(f"Merhaba {name}", end="\n")
```

## Alıştırmalar

Hepsini `python-practice` projende ayrı dosyalar olarak yaz:

1. **FizzBuzz:** 1–100 arası sayıları yazdır; 3'e bölünenlerde "Fizz", 5'e bölünenlerde "Buzz", ikisine de bölünenlerde "FizzBuzz".
2. **Şifre kontrolü:** Kullanıcıdan şifre al; en az 8 karakter, en az bir rakam içeriyorsa "güçlü" de. (`any(c.isdigit() for c in s)` işine yarar.)
3. **Sayı tahmin oyunu:** `import random; secret = random.randint(1, 100)` — kullanıcı bulana kadar "daha büyük / daha küçük" ipucu ver, deneme sayısını raporla.
