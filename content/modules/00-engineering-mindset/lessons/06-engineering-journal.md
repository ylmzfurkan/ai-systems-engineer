---
title: "Engineering Journal & Öğrenme Sistemi"
order: 6
summary: "Günlük engineering journal alışkanlığını kur; öğrendiğini yazarak kalıcılaştır."
resources:
  - title: "Learn in Public — swyx"
    url: "https://www.swyx.io/learn-in-public"
---

# Engineering Journal & Öğrenme Sistemi

Roadmap'in en küçük görünen ama en yüksek getirili alışkanlığı: **her gün yazmak.** Yazmak, öğrenmenin çıktısı değil, öğrenmenin kendisidir — anlamadığın şeyi yazamazsın ve yazarken anlamadığını fark edersin.

## Journal formatı

GitHub'da `learning-journal` repon olacak (Git dersinde açtın). Her gün için kısa bir kayıt:

```markdown
## 2026-07-16

**Bugün ne yaptım:** uv ile ilk Python projemi kurdum, virtual environment kavramını öğrendim.

**Ne öğrendim:** uv, pip'ten farklı olarak lock file tutuyor — böylece
başka makinede birebir aynı bağımlılıklar kuruluyor.

**Nerede takıldım:** Docker'da postgres container'ı port çakışması verdi.
`lsof -i :5432` ile 5432'yi kullanan süreci buldum, eski kurulumu kapattım.

**Yarın:** pytest'e başlayacağım.
```

Dört soru, beş dakika. Önemli olan format değil, **süreklilik**.

## Neden işe yarıyor

1. **Debugging hafızası** — Aynı hatayla 3 ay sonra tekrar karşılaşacaksın. Journal'ında çözümü hazır.
2. **İlerleme kanıtı** — Motivasyon düştüğünde geriye bak: 60 gün önce terminal'de `cd` öğreniyordun.
3. **Mülakat malzemesi** — "Zor bir problemi nasıl çözdün?" sorusunun cevapları journal'ında birikiyor.
4. **Yazma pratiği** — Roadmap'in ileri fazlarında makale ve dokümantasyon yazacaksın; bu onun antrenmanı.

## Learn in public

Journal özelin; ama öğrendiklerinin bir kısmını **açıkta** paylaş:

- Haftada bir, journal'ından bir konuyu kısa bir yazıya çevir (blog, LinkedIn, dev.to).
- "Herkes bunu zaten biliyor" hissi yanıltıcıdır — senden bir adım geride olan binlerce kişi için o yazı değerli.
- Yazıların, portfolyonun parçası: işe alan kişi kod kadar iletişim becerisine de bakar.

## Bu platformla birlikte kullanımı

Her ders sonunda journal'a en az iki satır yaz. Modül projelerini bitirdiğinde, projenin README'sine "lessons learned" bölümü ekle — bu alışkanlık Modül 15'teki portfolio standardının temeli.

## Alıştırma

1. `learning-journal` repona bugünün ilk kaydını at ve push'la.
2. Kaydında bu modülde öğrendiğin en şaşırtıcı şeyi bir cümleyle açıkla.
3. Telefonuna veya takvimine günlük hatırlatıcı koy: "5 dk journal".
