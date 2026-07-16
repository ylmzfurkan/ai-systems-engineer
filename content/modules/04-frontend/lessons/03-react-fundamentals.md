---
title: "React Temelleri"
order: 3
summary: "Component, props, JSX ve render mantığı."
resources:
  - title: "React — Learn (resmi)"
    url: "https://react.dev/learn"
  - title: "React — Describing the UI"
    url: "https://react.dev/learn/describing-the-ui"
---

# React Temelleri

React'in tek büyük fikri şudur: **UI = f(state)**. Arayüzü elle güncellemezsin ("şu div'in içine şunu yaz"); verinin o anki haline göre arayüzün *nasıl görünmesi gerektiğini* tarif edersin, gerisini React halleder. Bu zihinsel dönüşümü yapan kişi React'i öğrenmiştir; yapmayan, jQuery yazar gibi React yazar.

Pratik ortam: yeni bir Next.js projesi aç (`npx create-next-app@latest react-practice`) — React'i onun içinde öğreneceğiz; Next.js'e özgü kısımlar sonraki derste.

## Component: UI'ın fonksiyonu

Component = props alan, JSX döndüren fonksiyon:

```tsx
interface DocCardProps {
  title: string;
  tags: string[];
  done?: boolean;
}

function DocCard({ title, tags, done = false }: DocCardProps) {
  return (
    <article className="card">
      <h2>{title}</h2>
      {done && <span className="badge">✓ işlendi</span>}
      <ul>
        {tags.map(tag => <li key={tag}>{tag}</li>)}
      </ul>
    </article>
  );
}

// Kullanım — HTML etiketi gibi:
<DocCard title="RAG Notları" tags={["ai", "search"]} done />
```

JSX kuralları (HTML'den farkları):

- `class` değil `className` (`class` JS'te ayrılmış kelime).
- `{ }` içine herhangi bir JS ifadesi gömülür: değişken, `map`, ternary.
- Component adı **büyük harfle** başlar — React küçük harfi HTML etiketi sanır.
- Tek kök eleman döndürülür; gerekirse boş sarmalayıcı: `<>...</>`.

## Listeler ve key

```tsx
{docs.map(doc => <DocCard key={doc.id} title={doc.title} tags={doc.tags} />)}
```

`key`, React'in "hangi eleman hangisiydi" muhasebesidir: liste değişince neyin eklendiğini/silindiğini key'lerden anlar. Kural: key **veriden gelen kararlı kimlik** olmalı (`doc.id`); dizi index'i kullanma — sıralama değişince React elemanları karıştırır (yanlış input değerlerinin başka satıra "ışınlanması" klasiği).

## Koşullu render

```tsx
{isLoading && <Spinner />}                          {/* true ise göster */}
{error ? <ErrorBox msg={error} /> : <DocList />}    {/* ya biri ya diğeri */}
{docs.length === 0 && <p>Henüz doküman yok.</p>}    {/* boş durum! */}
```

Modül 04 quiz'inde vardı, şimdi kod olarak: loading / error / boş — üç durumu da tasarlamak profesyonellik çizgisidir.

## Props aşağı akar

Veri **yukarıdan aşağı** akar: parent, child'a props verir. Child, props'u **değiştiremez** (Python'daki "fonksiyon argümanını mutate etme" görgüsünün katılaştırılmış hali). Child'ın parent'a bir şey söylemesi gerekiyorsa, parent ona **fonksiyon** verir:

```tsx
function DocCard({ title, onDelete }: { title: string; onDelete: () => void }) {
  return (
    <article>
      <h2>{title}</h2>
      <button onClick={onDelete}>Sil</button>
    </article>
  );
}

// Parent:
<DocCard title="Notlar" onDelete={() => handleDelete(doc.id)} />
```

Bu, Modül 01'deki "fonksiyonlar da birer değerdir" dersinin React'teki hayatıdır: callback'ler props olarak gezer. Dikkat: `onClick={handleDelete()}` **yanlış** (hemen çağırır), `onClick={handleDelete}` veya `onClick={() => handleDelete(id)}` doğru.

## Composition: children

Component'ler iç içe geçebilir — `children` prop'u "içine ne koyulursa" demektir:

```tsx
function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

<Panel title="Dokümanlar">
  <DocCard title="a" tags={[]} />
  <DocCard title="b" tags={[]} />
</Panel>
```

Modül 01'de composition'ı sınıflarla öğrendin; React'te aynı prensip UI'a uygulanır: küçük, tek işli component'ler birleşerek ekran olur.

## Component'lere bölme sanatı

Ne zaman yeni component? Pratik sinyaller:

1. Aynı JSX bloğunu ikinci kez yapıştırıyorsun → component çıkar.
2. Bir bölümü tek başına anlatabiliyorsun ("bu, doküman kartı") → component.
3. Return 50 satırı geçti ve girintiden okunmuyor → böl.

Ters uyarı da geçerli: her `div`'i component yapma. İki yerde kullanılmayan, kendi mantığı olmayan parçalar yerinde kalsın — erken soyutlama, Modül 01'deki "her şeyi class yapma" uyarısının kardeşidir.

## Alıştırmalar

1. react.dev'in "Describing the UI" bölümünü oku ve interaktif örnekleri **kendin değiştirerek** çalıştır.
2. `DocCard`, `TagList`, `Panel` component'lerini kur; sahte bir `docs` dizisini `map` + `key` ile listele; boş liste durumunu ekle.
3. `onDelete` callback zincirini kur: kart siline basınca parent listeden çıkarsın (şimdilik `console.log` da yeter — state'i sonraki derste bağlayacağız).
4. Key deneyi: listeyi `key={index}` ile render et, başa eleman ekleyen bir buton koy, her karta bir `<input>` ekle — input değerlerinin nasıl kaydığını bizzat gör. Sonra `key={doc.id}`'ye çevir ve düzeldiğini izle. Journal'a yaz.
