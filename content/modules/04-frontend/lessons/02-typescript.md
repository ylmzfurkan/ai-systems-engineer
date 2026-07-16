---
title: "TypeScript"
order: 2
summary: "JavaScript + tipler: interface, union, generics ve strict mode."
resources:
  - title: "TypeScript Handbook"
    url: "https://www.typescriptlang.org/docs/handbook/intro.html"
  - title: "TypeScript Playground"
    url: "https://www.typescriptlang.org/play"
---

# TypeScript

TypeScript = JavaScript + tip sistemi. Python'daki type hints yolculuğunun (Modül 01) frontend karşılığı — ama bir farkla: Python'da tipler opsiyonel süstü, TypeScript'te **derleyici** hataları çalıştırmadan önce keser. Modern frontend'in tamamı TS ile yazılıyor; Next.js projen de öyle olacak.

Deneme alanı: kurulum derdi olmadan [TypeScript Playground](https://www.typescriptlang.org/play) kullan; projede ise Next.js zaten her şeyi kurmuş olacak.

## JavaScript hızlandırması (Python'cu gözüyle)

```typescript
const name = "Furkan";            // sabit referans (varsayılanın bu olsun)
let count = 0;                    // değişebilir
// var → eski, kullanma

const skills = ["python", "sql"];         // dizi
const user = { id: 1, name: "Furkan" };   // nesne (Python dict'e benzer ama alan erişimi: user.name)

// Fonksiyonlar — üç yazım:
function add(a: number, b: number): number { return a + b; }
const add2 = (a: number, b: number): number => a + b;      // arrow — React'te hep bu
skills.map(s => s.toUpperCase());                           // tek satır arrow

// Python karşılıkları:
skills.map(s => s.length)           // [len(s) for s in skills]
skills.filter(s => s !== "sql")     // [s for s in skills if s != "sql"]
skills.includes("python")           // "python" in skills
Object.keys(user)                   // user.keys()
`Merhaba ${name}`                   // f"Merhaba {name}"  (backtick!)
```

İki tuzak: eşitlikte **her zaman** `===` kullan (`==` tip dönüştürerek karşılaştırır, sürprizlidir) ve `null` ile `undefined` diye iki "yok" değeri vardır (pratikte ikisini de `value == null` yerine tip sistemiyle yöneteceğiz).

## Tipler ve interface

```typescript
interface Document {
  id: number;
  title: string;
  tags: string[];
  summary?: string;              // opsiyonel alan (string | undefined)
}

const doc: Document = { id: 1, title: "RAG Notları", tags: ["ai"] };

doc.titl = "x";                  // ❌ derleme hatası: 'titl' diye alan yok
```

Bu, Pydantic modellerinin karşılığıdır — ama önemli bir farkla: TypeScript tipleri **çalışma zamanında yoktur** (derlenince silinir). Yani TS, API'den gelen veriyi *doğrulamaz*; sadece senin kodunun kendi içinde tutarlı olmasını garantiler. Sınır doğrulaması gerekiyorsa (Modül 01'deki "sınırdan geçen veri" kuralı) `zod` gibi kütüphaneler kullanılır — şimdilik bilmen yeterli.

## Union tipler ve daraltma (narrowing)

TypeScript'in süper gücü — "bu değer şunlardan biri":

```typescript
type Status = "processing" | "done" | "failed";     // literal union

interface Doc { status: Status; summary?: string }

function label(doc: Doc): string {
  switch (doc.status) {
    case "processing": return "İşleniyor…";
    case "done": return doc.summary ?? "Özet yok";   // ?? : null/undefined ise sağdaki
    case "failed": return "Hata!";
  }                                                   // case unutursan derleyici söyler!
}
```

`Status`'a `"queued"` eklediğin gün, onu işlemeyen her switch **derleme hatası** verir — değişikliğin dokunduğu her yeri derleyici sana listeler. Refactor güvenliği denen şey budur.

Null yönetimi de aynı mekanizma:

```typescript
function findDoc(id: number): Document | undefined { ... }

const doc = findDoc(1);
doc.title;                 // ❌ hata: doc undefined olabilir
if (doc) doc.title;        // ✓ if içinde tip Document'e daraldı
doc?.title;                // ✓ optional chaining: undefined ise undefined döner
```

Python'da `None` kontrolünü unutursan çalışma zamanında patlar; TS'te derleyici unutturmaz.

## Generics: tip parametreleri

```typescript
interface ApiResponse<T> {          // T: içerideki verinin tipi
  items: T[];
  total: number;
}

async function fetchList<T>(url: string): Promise<ApiResponse<T>> {
  const res = await fetch(url);
  return res.json();
}

const docs = await fetchList<Document>("/api/v1/documents");
docs.items[0].title;               // ✓ derleyici Document olduğunu biliyor
```

Modül 03'te yazdığın sayfalama cevabı (`{items, total}`) burada tip olarak karşına çıktı — API sözleşmesinin iki ucu birleşiyor.

## async/await: tanıdık gelecek

```typescript
async function loadDocument(id: number): Promise<Document> {
  const res = await fetch(`/api/v1/documents/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);    // fetch, 404'te throw ETMEZ!
  return res.json();
}
```

Python'un `async/await`'iyle aynı zihinsel model (Modül 01). Kritik fark: `fetch` HTTP hatasında exception fırlatmaz — `res.ok`'u **senin** kontrol etmen gerekir. Bunu unutmak, frontend'in en klasik sessiz hatasıdır.

## strict mode

Projede `tsconfig.json` içinde `"strict": true` olacak (Next.js varsayılanı). Bu, "null olabilir" kontrollerini zorunlu kılar. Kaçış kapısı olan `any` tipini kullanma: `any` yazdığın yerde TypeScript'i kapatmış olursun. Gerçekten bilinmeyen veri için `unknown` kullan — o, kullanmadan önce daraltmaya zorlar.

## Alıştırmalar

1. Playground'da `Status` union'lı `label` fonksiyonunu yaz; sonra union'a `"queued"` ekle ve derleyicinin seni nasıl yönlendirdiğini izle.
2. Modül 03 API'nin tiplerini yaz: `Document`, `UserOut`, `ApiResponse<T>`, login cevabı. Bunları dosyada topla — dashboard projesinde aynen kullanacaksın.
3. `fetchList<T>` fonksiyonunu yaz ve `res.ok` kontrolü olmadan 404 URL'le çağırınca ne olduğunu gözlemle (sessiz bozuk veri!) — sonra kontrolü ekle.
4. Python→TS çeviri antrenmanı: Modül 01'deki kelime sayacı alıştırmasını TypeScript'e çevir (`Map<string, number>` kullan). İki dilin farkını journal'a not et.
