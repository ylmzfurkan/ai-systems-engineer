---
title: "Tailwind ve UI Pratiği"
order: 6
summary: "Utility-first CSS ile hızlı, tutarlı arayüz geliştirme."
resources:
  - title: "Tailwind CSS Docs"
    url: "https://tailwindcss.com/docs"
  - title: "Refactoring UI (tasarım prensipleri)"
    url: "https://www.refactoringui.com/"
---

# Tailwind ve UI Pratiği

CSS'i ayrı dosyada yazmak yerine Tailwind, hazır **utility class'ları** doğrudan markup'a koydurur. İlk bakışta "çirkin" gelir; bir hafta sonra dönemezsin. Modern React ekosisteminin fiili standardı — bu platform da dahil.

## Fikir: sınırlı seçenekler, tutarlı sonuç

```tsx
// Eski dünya: style.css'e .card yaz, isim uydur, dosya değiştir...
// Tailwind:
<article className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 hover:border-zinc-600">
  <h2 className="font-semibold text-zinc-100">RAG Notları</h2>
  <p className="mt-2 text-sm text-zinc-500">Son güncelleme: dün</p>
</article>
```

Her class tek bir CSS özelliğidir: `p-5` → padding, `rounded-xl` → border-radius, `text-sm` → font-size. Asıl güç **ölçek sistemi**: `p-1, p-2, p-4, p-5...` gibi sınırlı adımlar vardır; `padding: 17px` yazamazsın. Bu kısıt, tasarım tutarlılığını *zorlar* — amatör arayüzleri ele veren şey, her yerde birbirinden 2px farklı boşluklardır.

Sık kullanacağın aileler (ilk hafta bu tablo yetecek):

| Aile | Örnekler |
|------|----------|
| Boşluk | `p-4` `px-6` `py-2` `m-4` `mt-2` `gap-3` `space-y-2` |
| Yazı | `text-sm` `text-2xl` `font-semibold` `tracking-tight` `text-zinc-400` |
| Kutu | `rounded-lg` `border` `border-zinc-800` `bg-zinc-900` `shadow-sm` |
| Layout | `flex` `items-center` `justify-between` `grid` `grid-cols-2` `max-w-3xl` `mx-auto` |
| Boyut | `w-full` `h-8` `min-w-0` `shrink-0` |

Önceki dersin flexbox/grid bilgisi aynen geçerli — Tailwind sadece kısa yazımı: `display:flex; justify-content:space-between` → `flex justify-between`.

## Durumlar ve responsive: prefix'ler

```tsx
<button className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40">
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
```

- `hover:` `focus:` `disabled:` — durum stilleri, JS'siz.
- `sm:` `md:` `lg:` — **min-width** breakpoint'leri. Prefix'siz class mobil halidir, prefix'liler büyük ekranda üstüne biner: mobile-first (önceki dersin prensibi, Tailwind diliyle).

## Tekrarla mücadele: component çıkar, class değil

Aynı class dizisi üçüncü kez yapıştırılıyorsa çözüm Tailwind'de değil React'tedir:

```tsx
function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 ${className}`}>
      {children}
    </div>
  );
}
```

Bu, Modül 03'teki "SQL'i repository'de topla" kuralının UI karşılığı: tekrar, soyutlamanın sinyalidir — ama soyutlama aracın component'tir, CSS sınıfı değil.

## 20 dakikada tasarım okuryazarlığı

Framework değil göz meselesi — dört kural, arayüzünü amatörlükten çıkarır:

1. **Boşluğa cimri davranma.** Sıkışık arayüz = amatör arayüz. Elemanlar arası nefes payı bırak (`gap-4`, `space-y-6`, `p-5`); kararsızsan büyüğünü seç.
2. **Gri tonlarıyla hiyerarşi kur.** Her şey aynı renkte bağırmasın: başlık `text-zinc-100`, gövde `text-zinc-400`, ikincil bilgi `text-zinc-500`. Renk (emerald gibi) sadece eylem ve vurgu içindir.
3. **Font boyutundan önce weight dene.** Başlığı öne çıkarmak için `text-2xl` yerine önce `font-semibold` — daha az boyut çeşidi, daha sakin sayfa.
4. **Hizala.** Her şey bir grid'e otursun; `max-w-5xl mx-auto` ile içerik ortalanır, kenarlara yapışmaz.

Bu platformun arayüzüne bak: dört kuralın hepsini bulabilirsin (kart boşlukları, zinc hiyerarşisi, emerald'in yalnızca ilerleme/eylemde kullanımı).

## Dark mode ve tema notu

Tailwind 4'te tema, CSS değişkenleriyle (`@theme`) tanımlanır; `dark:` prefix'i sistem temasına göre stil verir. Dashboard projen için pragmatik yol: bu platform gibi **tek koyu tema** ile başla — iki temayı da mükemmel yapmaya çalışmak, ilk projede kapsam şişmesidir (Modül 15'teki "kapsam disiplini"nin ilk provası).

## Alıştırmalar

1. Ders 1'deki framework'süz doküman panelini Tailwind'le yeniden yap — CSS dosyası olmadan. İkisini yan yana koy: hangisi daha hızlı gelişti?
2. `Card`, `Button` (primary/ghost varyantlı), `Badge` component'lerini çıkar; props ile varyant seç (`variant === "primary" ? "bg-emerald-600..." : "bg-zinc-800..."`).
3. Responsive ızgara: doküman kartlarını `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` ile diz, tarayıcıyı daraltıp genişleterek kırılımları izle.
4. Göz antrenmanı: dört tasarım kuralını bilinçli çiğneyen bir sayfa yap (sıkışık, her şey beyaz ve bold, hizasız) — sonra kurallara uyarak düzelt. Öncesi/sonrası ekran görüntüsünü journal'a koy; farkı kelimelerle açıkla.
