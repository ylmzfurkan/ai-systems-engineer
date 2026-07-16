# AI Systems Engineer — Eğitim Platformu

Kişisel eğitim platformu. Hedef: **şirketlerin gerçek problemlerini çözen AI sistemleri kuran mühendis olmak.** Müfredat `ROADMAP.md`'de — 16 modül, takvim yok, modül bazlı ilerleme.

**Canlı:** https://ylmzfurkan.github.io/ai-systems-engineer/ (her push'ta GitHub Actions ile otomatik deploy)

## Çalıştırma

```bash
cd platform
npm install
npm run dev
# → http://localhost:3000
```

## Mimari notu

Uygulama **tamamen statik** üretilir (`next build`, `output: "export"`) ve GitHub Pages'te barınır — sunucu ve veritabanı yoktur. İlerleme (ders/checklist/quiz) tarayıcının **localStorage**'ında tutulur: her cihaz kendi ilerlemesini kalıcı saklar, cihazlar arası senkronizasyon yoktur.

## Yapı

```
ROADMAP.md            # revize edilmiş modül bazlı roadmap
content/modules/      # müfredat içeriği (dosya tabanlı)
  00-engineering-mindset/
    module.json       # modül meta: başlık, hedefler, contentStatus
    lessons/*.md      # dersler (frontmatter + Türkçe içerik)
    project.md        # modül projesi + exit criteria checklist
    quiz.json         # quiz soruları
platform/             # Next.js uygulaması
  data/progress.db    # ilerleme verisi (SQLite, gitignore'da)
```

## İçerik durumu

- **Modül 00–01:** tam ders içerikleri hazır.
- **Modül 02–15:** iskelet halinde (hedefler + kaynaklar + proje + quiz hazır; tam ders anlatımları o modüle yaklaşınca Claude Code ile üretilecek). Yeni içerik eklemek = ilgili klasöre `.md` yazmak; platform otomatik görür.

## Kurallar

1. Her modül bir projeyle biter — proje bitmeden modül bitmez.
2. Quiz geçme barajı %70; istediğin kadar tekrar çözebilirsin.
3. Her gün journal'a yaz, her hafta bir şey ship'le.
