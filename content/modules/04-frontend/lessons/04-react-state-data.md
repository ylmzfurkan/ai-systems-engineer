---
title: "State ve Veri Çekme"
order: 4
summary: "useState, useEffect ve API'den veri çekme desenleri."
resources:
  - title: "React — Managing State"
    url: "https://react.dev/learn/managing-state"
  - title: "React — Synchronizing with Effects"
    url: "https://react.dev/learn/synchronizing-with-effects"
---

# State ve Veri Çekme

Önceki ders statikti; gerçek uygulama **değişir**: kullanıcı yazar, tıklar, veri gelir. Değişen her şeyin adı **state** ve React'in kalbi şu döngüdür: *state değişir → component yeniden çalışır → ekran yeni state'i yansıtır.*

## useState

```tsx
"use client";                       // Next.js'te etkileşimli component işareti (sonraki ders)
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);       // [değer, güncelleyici]

  return <button onClick={() => setCount(count + 1)}>Tıklama: {count}</button>;
}
```

Kavranması gereken üç şey:

1. **Normal değişken neden olmaz?** `let count = 0; count++` ekranı değiştirmez — React'in haberi olmaz. `setCount` hem değeri günceller hem **yeniden render tetikler**.
2. **State değiştirilmez, değiştirilmişi verilir** (immutability):

```tsx
const [tags, setTags] = useState<string[]>([]);

tags.push("ai");                    // ❌ React fark etmez (aynı dizi referansı)
setTags([...tags, "ai"]);           // ✓ YENİ dizi ver
setDoc({ ...doc, title: "yeni" });  // ✓ nesnede de aynı: kopyala, değiştir
```

3. **Set asenkrondur:** `setCount(count + 1)` çağrısından hemen sonra `count` hâlâ eskidir; yeni değer bir sonraki render'da gelir. Önceki değere dayalı güncellemede fonksiyon ver: `setCount(c => c + 1)`.

## Form: controlled input

```tsx
function DocForm({ onSubmit }: { onSubmit: (title: string) => void }) {
  const [title, setTitle] = useState("");

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(title); setTitle(""); }}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} />
      <button type="submit" disabled={title.trim() === ""}>Ekle</button>
    </form>
  );
}
```

`value` + `onChange` ikilisi input'u state'e bağlar (controlled): input'ta görünen şey **her zaman** state'tir. Ödülü hemen görüyorsun: `disabled={...}` gibi kurallar state'ten türeyiveriyor. `e.preventDefault()` tarayıcının sayfayı yenilemesini durdurur — form'larda refleks olsun.

## State'i nereye koymalı? Lifting state up

İki component aynı veriyi görüyorsa state, **ikisinin ortak parent'ında** yaşar; aşağı props, yukarı callback akar:

```tsx
function DocsPage() {
  const [docs, setDocs] = useState<Doc[]>([]);

  return (
    <>
      <DocForm onSubmit={(title) => setDocs(prev => [...prev, { id: crypto.randomUUID(), title }])} />
      <DocList docs={docs} onDelete={(id) => setDocs(prev => prev.filter(d => d.id !== id))} />
    </>
  );
}
```

"State'i mümkün olan en aşağıda, gereken kadar yukarıda tut" — erken globalleştirme (her şeyi en tepeye koymak), her tuşta tüm sayfayı render ettirir.

## API'den veri çekmek: useEffect

Render fonksiyonu **saf** olmalıdır — içinde fetch yapamazsın (her render'da yeniden çağrılırdı). Dış dünyayla senkronizasyonun yeri `useEffect`:

```tsx
function DocsPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;                         // unmount sonrası set'i önle

    async function load() {
      try {
        const res = await fetch("/api/v1/documents");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) setDocs(data.items);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Bilinmeyen hata");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();

    return () => { cancelled = true; };            // cleanup
  }, []);                                          // [] = sadece ilk render'da

  if (loading) return <p>Yükleniyor…</p>;
  if (error) return <p role="alert">Hata: {error}</p>;
  if (docs.length === 0) return <p>Henüz doküman yok.</p>;
  return <DocList docs={docs} onDelete={...} />;
}
```

Parçaları oku:

- **Dependency dizisi** `[]`: effect ne zaman yeniden çalışsın? Boş = bir kez. `[docId]` = docId değişince. Diziyi yanlış vermek, React'in bir numaralı bug kaynağıdır — ESLint uyarısını **asla** susturma.
- **Cleanup** (`return () => ...`): component ekrandan kalkarsa veya effect yeniden çalışacaksa önce bu çağrılır. Cancelled bayrağı, "cevap geldiğinde kullanıcı çoktan başka sayfada" senaryosunun hatasını önler.
- **Üç durum** (loading/error/boş) yine sahnede — artık gerçek state olarak.

Not: production uygulamalarda bu deseni elle yazmak yerine kütüphane kullanılır (TanStack Query) ya da Next.js server component'leriyle hiç gerek kalmaz (sonraki ders). Ama deseni elle bir kez kurmadan o araçların ne çözdüğünü anlayamazsın.

## Alıştırmalar

1. `DocsPage`'i tamamen kur: form + liste + silme, hepsi state üzerinden. Mutation yok — spread ile yeni dizi.
2. Modül 03 API'ne bağla: FastAPI'yi `docker compose up` ile kaldır, `useEffect` ile gerçek listeyi çek. CORS hatası alacaksın — FastAPI'ye `CORSMiddleware` ekle (dokümantasyondan bul: bu, "dokümantasyon okuma" antrenmanıdır).
3. Üç durumu bizzat üret: backend'i kapat (error), `asyncio.sleep(3)` ekle (loading'i gör), boş DB ile aç (boş durum).
4. Batching deneyi: bir butonda `setCount(count + 1)` üç kez üst üste çağır — neden 1 arttığını gözlemle; `setCount(c => c + 1)` üçlüsüyle karşılaştır. Journal'a açıkla.
