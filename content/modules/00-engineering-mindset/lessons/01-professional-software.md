---
title: "Profesyonel Yazılım Nasıl Geliştirilir"
order: 1
summary: "Gerçek şirketlerde yazılımın nasıl yazıldığını, review edildiğini ve ship edildiğini anla."
resources:
  - title: "GitHub Flow"
    url: "https://docs.github.com/en/get-started/using-github/github-flow"
  - title: "Google Engineering Practices — Code Review"
    url: "https://google.github.io/eng-practices/review/"
---

# Profesyonel Yazılım Nasıl Geliştirilir

Bu roadmap'in hedefi hobi projeleri yapmak değil — **şirketlerin gerçek problemlerini çözen sistemler** kurmak. O yüzden ilk ders, kodun profesyonel ortamda nasıl bir yaşam döngüsünden geçtiğini anlamak.

## Yazılımın yaşam döngüsü

Bir şirkette bir feature şu adımlardan geçer:

1. **Problem tanımı** — Biri bir ihtiyaç tarif eder (ticket, issue, PRD). Kod yazmak burada başlamaz; problemi anlamakla başlar.
2. **Tasarım** — Küçük işlerde kafada, büyük işlerde yazılı bir design doc ile: hangi bileşenler değişecek, veri nasıl akacak, neler ters gidebilir?
3. **Branch aç, kodla** — `main` branch'i her zaman çalışır durumda tutulur. İş, ayrı bir branch'te yapılır.
4. **Test yaz** — Profesyonel kod, test edilmemişse bitmiş sayılmaz. Test, "kodum çalışıyor" iddiasının kanıtıdır.
5. **Pull Request (PR) aç** — Kodunu takım arkadaşların inceler (code review). Amaç hata bulmak kadar bilgiyi yaymaktır.
6. **CI çalışır** — Otomatik sistemler (GitHub Actions gibi) testleri ve lint'i her PR'da çalıştırır.
7. **Merge & deploy** — Kod `main`'e girer, oradan production'a çıkar.
8. **İzleme** — Deploy sonrası metrikler ve loglar izlenir. "Ship ettim, bitti" diye bir şey yoktur.

## Senin için anlamı

Tek başına çalışıyor olsan bile **bu disiplinle çalış**:

- Her projeye Git ile başla, anlamlı commit'ler at.
- Kendi kendine PR aç ve kendi kodunu gözden geçir — bu alışkanlık seni gerçek takım ortamına hazırlar.
- "Çalışıyor" ile "bitti" arasındaki farkı öğren: bitti = test edilmiş + dokümante edilmiş + deploy edilebilir.

## Engineering mindset'in üç kuralı

1. **Anlamadığın şeyi çalıştırma.** Stack Overflow'dan veya bir AI'dan kopyaladığın kodu, her satırını açıklayabilene kadar incele.
2. **Hata mesajlarını oku.** Hata mesajı düşman değil, yol haritasıdır. Panik yerine mesajı baştan sona oku, hangi dosya ve satırda olduğuna bak.
3. **Küçük adımlarla ilerle.** Büyük değişiklikleri tek seferde yapma. Küçük yap, çalıştığını doğrula, devam et.

## Alıştırma

- GitHub Flow dokümanını oku (kaynaklarda linki var).
- Herhangi bir popüler açık kaynak projeye git (örn. FastAPI reposu), 2-3 merge edilmiş PR'ı incele: açıklama nasıl yazılmış, review yorumları neye benziyor, kaç commit var?
