---
title: "Next.js App Router"
order: 5
summary: "Server component'ler, routing, layout'lar ve server actions."
resources:
  - title: "Next.js — Learn"
    url: "https://nextjs.org/learn"
  - title: "Next.js — App Router Docs"
    url: "https://nextjs.org/docs/app"
---

# Next.js App Router

React sana component modelini verdi; Next.js onu **uygulamaya** çevirir: routing, sunucu tarafı render, veri çekme, build sistemi. Şu an kullandığın bu eğitim platformu da Next.js — yani örnek uygulamanın kaynak kodu elinin altında (`platform/` klasörünü aç, dersle karşılaştır).

## Dosya tabanlı routing

URL yapısı = klasör yapısı:

```
src/app/
  layout.tsx                    → tüm sayfaları saran kabuk
  page.tsx                      → /
  documents/
    page.tsx                    → /documents
    [id]/
      page.tsx                  → /documents/42   (dinamik segment)
```

```tsx
// app/documents/[id]/page.tsx
export default async function DocPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;          // dinamik segment parametresi
  return <h1>Doküman {id}</h1>;
}
```

`layout.tsx` sayfaları sarar (navbar, footer buraya) ve sayfa geçişlerinde **yeniden render edilmez** — durumunu korur. Link'ler `next/link` ile verilir: `<Link href="/documents">` tam sayfa yenilemeden geçiş yapar.

## Büyük fikir: server ve client component'ler

App Router'da her component **varsayılan olarak sunucuda** çalışır:

```tsx
// app/documents/page.tsx — SERVER component (işaret gerekmez)
export default async function DocumentsPage() {
  const res = await fetch("http://api:8000/v1/documents", { cache: "no-store" });
  const data = await res.json();

  return (
    <ul>
      {data.items.map((d: Doc) => <li key={d.id}>{d.title}</li>)}
    </ul>
  );
}
```

Dur ve farkı gör: **useEffect yok, loading state yok, cancelled bayrağı yok.** Component `async` — veriyi doğrudan `await` eder, HTML sunucuda hazır iner. Önceki derste elle kurduğun desenin ne kadarının "client'ta veri çekme"nin bedeli olduğunu şimdi anlıyorsun.

Server component'in kuralları: `useState`/`useEffect`/`onClick` **kullanamaz** (sunucuda tıklama yoktur); karşılığında DB'ye ve secret'lara doğrudan erişebilir, bundle'a JS eklemez.

Etkileşim gereken yerde dosyanın başına `"use client"` yazılır:

```tsx
// components/DeleteButton.tsx — CLIENT component
"use client";
import { useState } from "react";

export function DeleteButton({ id }: { id: number }) {
  const [pending, setPending] = useState(false);
  ...
}
```

**Tasarım deseni:** sayfa server component olsun (veri çeker), etkileşimli parçalar küçük client component'ler olarak içine gömülsün. "En yaprakta client" — bundle küçük kalır, veri sunucuda kalır. Bu platformdaki `page.tsx`'ler (server) ile `QuizRunner.tsx` (`"use client"`) tam bu ayrımdır.

## Server actions: form'un sunucu tarafı

Veri **değiştirmek** için API endpoint'i yazmak yerine, sunucuda çalışan fonksiyonu doğrudan çağırabilirsin:

```tsx
// lib/actions.ts
"use server";
import { revalidatePath } from "next/cache";

export async function createDocument(formData: FormData) {
  const title = formData.get("title") as string;
  if (!title?.trim()) throw new Error("Başlık boş olamaz");   // sunucuda doğrula!
  await db.insert(...);                                        // DB'ye sunucuda yaz
  revalidatePath("/documents");                                // sayfanın verisini tazele
}
```

```tsx
// server component içinde:
import { createDocument } from "@/lib/actions";

<form action={createDocument}>
  <input name="title" />
  <button type="submit">Ekle</button>
</form>
```

`revalidatePath`, "bu sayfayı yeniden üret" der — form gönderilir, DB değişir, liste tazelenir; sen hiç fetch/setState yazmadın. Client component'ten de çağrılabilir (bu platformdaki "dersi tamamladım" butonu `useTransition` + action ile böyle çalışıyor). Unutma: action'lar sunucuda çalışır ama **istemciden tetiklenir** — girdiyi sunucuda doğrulamak zorundasın, tıpkı API endpoint'i gibi.

## Loading ve error dosyaları

Route klasörüne özel dosyalar koyarak durumları bildirimsel yönetirsin:

```
documents/
  page.tsx
  loading.tsx        → sayfa hazırlanırken otomatik gösterilir
  error.tsx          → sayfa hata fırlatırsa gösterilir ("use client" olmalı)
  not-found.tsx      → notFound() çağrılırsa
```

Üç durum (loading/error/boş) yine burada — ama artık framework seviyesinde.

## Ne zaman hangisi? Karar tablosu

| İhtiyaç | Araç |
|---------|------|
| Sayfaya veri çekmek | Server component + `await` |
| Veri değiştirmek (form, buton) | Server action + `revalidatePath` |
| Anlık etkileşim (input, açılır menü, optimistic UI) | Client component + `useState` |
| Client'ta sonradan veri çekmek (arama-yazdıkça gibi) | `useEffect`/TanStack Query (önceki dersin deseni) |

## Alıştırmalar

1. Bu platformun kodunu incele: `platform/src/app/modules/[slug]/page.tsx`'i aç; nerede server, nerede client component kullanıldığını ve `params`'ın nasıl `await` edildiğini bul. Journal'a keşiflerini yaz.
2. Kendi mini uygulamanı kur: `/documents` listesi (server component, Modül 03 API'sinden çeker) + `[id]` detay sayfası + `loading.tsx`.
3. Server action ile "doküman ekle" formu yaz (`revalidatePath` dahil); sonra formun boş başlıkla gönderilmesini sunucuda reddet ve hatayı `error.tsx`'te gör.
4. Ayrım antrenmanı: doküman kartına client-side "favorile" yıldızı ekle (`"use client"`, sadece o küçük component). Sayfanın geri kalanının server'da kaldığını, tarayıcıya inen JS'in küçüklüğünü DevTools Network'te gözlemle.
