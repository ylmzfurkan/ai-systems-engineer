---
title: "Geliştirme Ortamı Kurulumu"
order: 4
summary: "VS Code, Python (uv), Node.js, Docker, PostgreSQL ve Redis'i kur ve doğrula."
resources:
  - title: "uv — Python package manager"
    url: "https://docs.astral.sh/uv/"
  - title: "Docker Desktop for Mac"
    url: "https://docs.docker.com/desktop/setup/install/mac-install/"
  - title: "Homebrew"
    url: "https://brew.sh/"
---

# Geliştirme Ortamı Kurulumu

Bu derste roadmap boyunca kullanacağın tüm araçları kuruyoruz. macOS'te paket yöneticisi olarak **Homebrew** kullanacağız.

## 1. Homebrew

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew --version   # doğrula
```

## 2. VS Code

```bash
brew install --cask visual-studio-code
```

Kurulacak eklentiler: **Python** (Microsoft), **Pylance**, **ESLint**, **Prettier**, **Docker**. `Cmd+Shift+P` komut paletini öğren — VS Code'daki her şey oradan yapılır.

## 3. Git

```bash
brew install git
git config --global user.name "Furkan Yilmaz"
git config --global user.email "ylmzfurkann@gmail.com"
git config --global init.defaultBranch main
```

GitHub için SSH anahtarı oluştur:

```bash
ssh-keygen -t ed25519 -C "ylmzfurkann@gmail.com"
cat ~/.ssh/id_ed25519.pub   # bunu GitHub → Settings → SSH Keys'e ekle
ssh -T git@github.com       # doğrula
```

## 4. Python — uv ile

`uv`, modern Python ekosisteminin en hızlı paket ve ortam yöneticisi. `pip` + `venv` + `pyenv`'in hepsinin yerini tutar:

```bash
brew install uv
uv python install 3.12        # Python kur
uv init deneme && cd deneme   # yeni proje
uv add requests               # paket ekle
uv run python main.py         # projenin ortamında çalıştır
```

Önemli kavram: **virtual environment**. Her projenin bağımlılıkları kendi izole ortamında durur; `uv` bunu senin yerine `.venv` klasöründe yönetir. Sistem Python'una asla paket kurma.

## 5. Node.js

```bash
brew install node
node --version && npm --version
```

## 6. Docker Desktop

Docker, uygulamaları **container** içinde çalıştırır — "benim makinemde çalışıyordu" problemini çözer.

```bash
brew install --cask docker
# Docker Desktop'ı bir kez elle aç, sonra:
docker run hello-world   # doğrula
```

## 7. PostgreSQL ve Redis — Docker ile

Veritabanlarını sisteme kurmak yerine Docker'da çalıştırmak daha temiz:

```bash
docker run -d --name postgres -e POSTGRES_PASSWORD=devpass -p 5432:5432 postgres:16
docker run -d --name redis -p 6379:6379 redis:7

docker ps                        # ikisi de çalışıyor mu?
docker exec -it postgres psql -U postgres   # PostgreSQL'e bağlan (\q ile çık)
```

Durdurup başlatmak: `docker stop postgres`, `docker start postgres`.

## Doğrulama listesi

Hepsi sürüm numarası dönüyorsa ortamın hazır:

```bash
git --version
uv --version
node --version
docker --version
docker ps        # postgres ve redis görünmeli
```

## Alıştırma

Yukarıdaki her aracı kur, doğrulama listesini çalıştır ve çıktının ekran görüntüsünü journal'ına ekle. Takıldığın her hatayı önce **kendin** okumaya çalış — hata mesajında genelde çözüm yazar.
