---
title: "HTML & CSS Temelleri"
order: 1
summary: "Semantik HTML, flexbox/grid ile layout ve responsive tasarım."
resources:
  - title: "MDN — Learn HTML"
    url: "https://developer.mozilla.org/en-US/docs/Learn/HTML"
  - title: "CSS Flexbox Guide (CSS-Tricks)"
    url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/"
  - title: "Flexbox Froggy (oyun)"
    url: "https://flexboxfroggy.com/"
---

# HTML & CSS Temelleri

Backend'in hazır; şimdi insanların dokunacağı yüzü kuruyorsun. React ve Next.js'in altında hâlâ HTML ve CSS yatar — bu temeli atlayan kişi, framework'te ilk layout sorununda duvara toslar. Hedefimiz derinlik değil, **sağlam çalışma bilgisi**: bir sayfayı sıfırdan, framework'süz dikebilmek.

## HTML: belgenin iskeleti

HTML, içeriğin **anlamını** işaretler — görünüşünü değil:

```html
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Doküman Paneli</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <nav>
      <a href="/">Ana sayfa</a>
      <a href="/documents">Dokümanlar</a>
    </nav>
  </header>

  <main>
    <h1>Dokümanlarım</h1>
    <section aria-label="Doküman listesi">
      <article class="card">
        <h2>RAG Notları</h2>
        <p>Son güncelleme: dün</p>
        <button type="button">Aç</button>
      </article>
    </section>
  </main>

  <footer><small>© 2026</small></footer>
</body>
</html>
```

**Semantik HTML** neden önemli: `<div>` yerine `<article>`, `<nav>`, `<main>` kullanmak tarayıcıya, ekran okuyucuya ve arama motoruna yapıyı anlatır. Kaba kural: her şeyi `<div>` yapıyorsan bir şeyi kaçırıyorsun. Formlar da ayrı önemli:

```html
<form>
  <label for="title">Başlık</label>
  <input id="title" name="title" type="text" required minlength="1">

  <label for="file">Dosya</label>
  <input id="file" name="file" type="file" accept=".pdf">

  <button type="submit">Yükle</button>
</form>
```

`label`'ın `for`'u input'un `id`'sine bağlanır — tıklanabilirlik ve erişilebilirlik bedava gelir.

## CSS: kutu modeli

Her element bir kutudur: içerik → `padding` → `border` → `margin`. Modern CSS'in ilk kuralı:

```css
* { box-sizing: border-box; }   /* width artık padding+border DAHİL — sürprizler biter */

.card {
  padding: 16px;               /* iç boşluk */
  margin-bottom: 12px;         /* dış boşluk */
  border: 1px solid #27272a;
  border-radius: 8px;
  background: #18181b;
  color: #e4e4e7;
}
```

Seçiciler: `.card` (class), `#header` (id — stillemede kaçın), `article h2` (iç içe), `.card:hover` (durum). Çakışmada daha **spesifik** seçici kazanır; kafan karışırsa daha az spesifik yaz, `!important`'a asla alışma.

## Flexbox: tek boyutlu düzen

Elemanları bir satırda ya da sütunda dizmek için:

```css
.toolbar {
  display: flex;
  justify-content: space-between;   /* ana eksende dağıt */
  align-items: center;              /* çapraz eksende hizala */
  gap: 12px;                        /* elemanlar arası boşluk */
}
```

Ezberlenecek üçlü: `justify-content` (ana eksen), `align-items` (dik eksen), `gap`. "Navbar'da logo solda, linkler sağda" gibi günlük işlerin %90'ı bu üçle çözülür.

## Grid: iki boyutlu düzen

Kart ızgaraları, dashboard yerleşimleri için:

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}
```

Bu tek satır, "sığdığı kadar sütun, her biri en az 280px, kalan alanı eşit paylaş" der — ve **kendiliğinden responsive'dir**. Karar kuralı: tek eksende dizilim → flex; satır **ve** sütun kontrolü → grid.

## Responsive: mobile-first

```css
.sidebar { display: none; }              /* varsayılan: mobil, sidebar gizli */

@media (min-width: 768px) {              /* ekran büyüdükçe zenginleştir */
  .sidebar { display: block; }
  .layout { display: grid; grid-template-columns: 240px 1fr; }
}
```

Önce dar ekrana tasarla, `min-width` medya sorgularıyla genişlet. `head`'deki `viewport` meta'sı olmadan hiçbiri mobilde çalışmaz — şablona koyduk, sebebi bu.

## Alıştırmalar

1. Flexbox Froggy'yi bitir (24 seviye, eğlenceli ve kalıcı öğretir).
2. Framework'süz "doküman paneli" yap: header + kart ızgarası + yükleme formu. Sadece HTML + tek CSS dosyası. Kartlar `auto-fill` grid'iyle dizilsin.
3. Aynı sayfayı mobile-first responsive yap: darda tek sütun, 768px üstünde çok sütun. Tarayıcının DevTools cihaz modunda test et.
4. DevTools alışkanlığı: herhangi bir sitede (örn. GitHub) sağ tık → İncele; kutu modelini Elements panelinde gözlemle, bir elementin padding'ini canlı değiştir. Frontend'in "print debug'ı" budur.
