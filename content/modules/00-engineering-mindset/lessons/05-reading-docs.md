---
title: "Dokümantasyon Nasıl Okunur"
order: 5
summary: "Resmi dokümantasyonu birincil kaynak olarak kullanma alışkanlığı kazan."
resources:
  - title: "FastAPI Docs (iyi dokümantasyon örneği)"
    url: "https://fastapi.tiangolo.com/"
  - title: "Diátaxis — dokümantasyon türleri framework'ü"
    url: "https://diataxis.fr/"
---

# Dokümantasyon Nasıl Okunur

İyi mühendisi ortalamadan ayıran en net beceri: **birincil kaynaktan öğrenebilmek.** YouTube tutorial'ı sadece hazırlayanın anladığı kadarını verir; dokümantasyon ise aracın sahibinin yazdığı tam haritadır.

## Dokümantasyonun 4 türü

Çoğu iyi dokümantasyon şu dört bölümden oluşur (Diátaxis modeli):

| Tür | Soru | Ne zaman kullanılır |
|-----|------|---------------------|
| **Tutorial** | "Nasıl başlarım?" | Aracı ilk kez öğrenirken |
| **How-to guide** | "X'i nasıl yaparım?" | Belirli bir görevi çözerken |
| **Reference** | "Bu fonksiyonun parametreleri ne?" | Kod yazarken, sürekli |
| **Explanation** | "Bu neden böyle tasarlanmış?" | Derinleşmek istediğinde |

Kaybolmuş hissediyorsan muhtemelen yanlış türdesin: tutorial gerekirken reference okuyorsundur ya da tersi.

## Etkili okuma stratejisi

1. **Önce "Getting Started" / "Quickstart"** — aracın zihinsel modelini kur. Kodu kendi makinende **çalıştırarak** oku, sadece gözle değil.
2. **Sonra ihtiyacın olan how-to** — tamamını okumaya çalışma; dokümantasyon roman değil, haritadır.
3. **Reference'ı yer imi yap** — çalışırken yanında açık dursun.
4. **Sürüme dikkat et** — okuduğun doküman, kullandığın sürümle aynı mı? En sık hata kaynağı budur.

## Hata mesajı → dokümantasyon akışı

Bir hata aldığında sıralama şu olmalı:

1. Hata mesajını **sonuna kadar** oku (özellikle Python traceback'te en alttaki satır).
2. Hatadaki anahtar terimi dokümantasyonda ara.
3. GitHub Issues'da ara — aynı hatayı büyük ihtimalle biri yaşamıştır.
4. AI'a sor — ama cevabı dokümantasyondan **doğrula**. AI eski sürüm bilgisi verebilir.

## AI çağında dokümantasyon okumak

Claude gibi araçlar varken neden dokümantasyon okuyasın? Çünkü:

- AI'ın önerdiği çözümün doğru olup olmadığını ancak konuyu bilen kişi anlar.
- Sistem tasarımı kararları (hangi aracı seçmeli, hangi mimari) dokümantasyondaki kavramsal bilgiyi gerektirir.
- Mülakatlarda ve gerçek iş tartışmalarında "AI'a sorarım" bir cevap değildir.

Doğru kullanım: AI'ı **hızlandırıcı** olarak kullan, **yerine geçen** olarak değil.

## Alıştırma

1. FastAPI dokümantasyonunun "First Steps" sayfasını aç ve örneği kendi makinende çalıştır (Python kurulumun hazır olmalı).
2. Aynı dokümantasyonda 4 Diátaxis türünün her birine bir örnek bul.
3. Journal'ına yaz: Bu doküman neyi iyi yapıyor?
