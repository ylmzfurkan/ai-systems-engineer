---
title: "Terminal & Shell Temelleri"
order: 2
summary: "Terminalde dosya sistemi, pipe'lar ve temel komutlarla rahat çalış."
resources:
  - title: "The Missing Semester — Shell"
    url: "https://missing.csail.mit.edu/2020/course-shell/"
  - title: "zsh Documentation"
    url: "https://zsh.sourceforge.io/Doc/"
---

# Terminal & Shell Temelleri

Bir mühendisin evi terminaldir. Docker, Git, cloud CLI'ları, deployment — hepsi terminalden yönetilir. macOS'te varsayılan shell **zsh**'dir.

## Dosya sistemi navigasyonu

```bash
pwd            # neredeyim? (print working directory)
ls -la         # bu klasörde ne var? (gizli dosyalar dahil, detaylı)
cd projects    # klasöre gir
cd ..          # bir üst klasöre çık
cd ~           # home klasörüne dön
```

Önemli kavram: **path**. `/Users/furkan/projects` gibi `/` ile başlayanlar *absolute path*, `projects/api` gibi olanlar bulunduğun yere göre *relative path*.

## Dosya işlemleri

```bash
mkdir -p src/lib      # klasör oluştur (-p: ara klasörleri de oluştur)
touch notes.md        # boş dosya oluştur
cp a.txt b.txt        # kopyala
mv old.txt new.txt    # taşı / yeniden adlandır
rm file.txt           # sil (geri dönüşü YOK, dikkatli ol)
cat file.txt          # dosya içeriğini yazdır
less file.txt         # sayfa sayfa görüntüle (q ile çık)
```

## Pipe ve redirect — terminalin süper gücü

Komutların çıktısını birbirine bağlayabilirsin:

```bash
# history içinde "docker" geçen satırları bul
history | grep docker

# bir klasördeki .py dosyalarını say
ls *.py | wc -l

# çıktıyı dosyaya yaz (> üzerine yazar, >> ekler)
echo "log satırı" >> app.log
```

`|` (pipe) soldaki komutun çıktısını sağdakine girdi yapar. Bu kompozisyon mantığı, ileride veri pipeline'ları kurarken de aynen karşına çıkacak.

## Süreç yönetimi

```bash
python server.py &     # arka planda çalıştır
ps aux | grep python   # çalışan süreçleri bul
kill <PID>             # süreci durdur
Ctrl+C                 # öndeki süreci durdur
```

## Ortam değişkenleri (environment variables)

API anahtarları ve konfigürasyon, koda gömülmez — ortam değişkeni olarak verilir:

```bash
export ANTHROPIC_API_KEY="sk-..."   # bu oturum için tanımla
echo $ANTHROPIC_API_KEY             # değerini gör
env | grep API                      # tanımlı değişkenleri listele
```

Kalıcı olması için `~/.zshrc` dosyasına yazılır. İleride `.env` dosyaları ve secrets management ile bunun profesyonel halini öğreneceksin.

## Alıştırma

1. Terminalde `~/practice` klasörü oluştur, içine 3 alt klasör ve birkaç dosya aç.
2. `find ~/practice -name "*.md"` ile markdown dosyalarını bul.
3. `history | grep cd | wc -l` — bugüne kadar kaç kez `cd` yazmışsın?
4. The Missing Semester'ın shell dersini izle/oku (kaynaklarda).
