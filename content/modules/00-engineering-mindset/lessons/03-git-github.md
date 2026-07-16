---
title: "Git & GitHub: Temel Akış"
order: 3
summary: "Versiyon kontrolünün mantığını kavra; commit, branch, push, PR akışını oturt."
resources:
  - title: "Pro Git Book (ücretsiz)"
    url: "https://git-scm.com/book/en/v2"
  - title: "GitHub Docs — Hello World"
    url: "https://docs.github.com/en/get-started/start-your-journey/hello-world"
---

# Git & GitHub: Temel Akış

Git, kodunun **zaman makinesi**dir: her anlamlı değişikliği bir "commit" olarak kaydeder. GitHub ise bu geçmişi bulutta saklayan ve işbirliğini sağlayan platformdur. İkisi aynı şey değildir: Git araç, GitHub servistir.

## Zihinsel model

Git'te dosyaların üç hali vardır:

```
Working Directory  →  Staging Area  →  Repository
  (değişiklik)         (git add)        (git commit)
```

- **Working directory:** üzerinde çalıştığın dosyalar
- **Staging area:** "bir sonraki commit'e girecekler" listesi
- **Repository:** kalıcı kayıt geçmişi

## Günlük akış

```bash
git init                       # yeni repo başlat (bir kere)
git status                     # ne değişmiş, ne stage'lenmiş?
git add src/main.py            # dosyayı stage'le
git add .                      # her şeyi stage'le (dikkatli kullan)
git commit -m "Add user authentication"
git log --oneline              # geçmişe bak
```

Commit mesajı yazarken: **ne yaptığını değil, neyi değiştirdiğini** söyle. "fix" değil, "Fix token expiry check in auth middleware".

## Branch: paralel evrenler

`main` her zaman çalışır durumda kalır; işini branch'te yaparsın:

```bash
git checkout -b feature/user-auth   # yeni branch aç ve geç
# ... kod yaz, commit at ...
git checkout main                   # main'e dön
git merge feature/user-auth         # branch'i main'e al
```

## GitHub ile çalışmak

```bash
# GitHub'da repo oluşturduktan sonra:
git remote add origin git@github.com:kullanici/repo.git
git push -u origin main            # ilk push
git push                           # sonrakiler

git clone git@github.com:kullanici/repo.git   # var olan repoyu indir
git pull                           # uzaktaki değişiklikleri çek
```

## Pull Request (PR)

PR, "bu branch'i main'e almak istiyorum, incele" demektir. Tek başına çalışırken bile PR aç:

1. Branch'ini push'la: `git push -u origin feature/user-auth`
2. GitHub'da "Compare & pull request" butonuna bas
3. Açıklamayı yaz: ne değişti, neden, nasıl test edildi
4. Kendi kodunu satır satır oku — göreceksin, hata bulacaksın
5. Merge et

## .gitignore

Her repoya koy. Commit edilmemesi gerekenler: bağımlılıklar (`node_modules/`, `.venv/`), gizli bilgiler (`.env`), üretilen dosyalar (`__pycache__/`, `dist/`).

```gitignore
.env
.venv/
node_modules/
__pycache__/
.DS_Store
```

**Altın kural: API anahtarı, şifre, secret asla commit edilmez.** Bir kez push'lanan secret, silsen bile geçmişte kalır ve sızmış sayılır.

## Alıştırma

1. GitHub hesabı aç (varsa profilini düzenle: fotoğraf, bio, konum).
2. `learning-journal` adında bir repo oluştur, clone'la.
3. Bir branch aç, `README.md`'ye kendini tanıtan birkaç satır ekle, commit'le, push'la, PR aç ve merge et.
4. `git log --oneline --graph` ile geçmişi incele.
