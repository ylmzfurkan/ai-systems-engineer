import Link from "next/link";
import { notFound } from "next/navigation";
import { getModule, getModules } from "@/lib/content";
import { QuizRunner } from "@/components/QuizRunner";

export function generateStaticParams() {
  return getModules().map((m) => ({ slug: m.slug }));
}

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mod = getModule(slug);
  if (!mod) notFound();

  // Statik sitede quiz tamamen tarayıcıda değerlendirilir.
  // (Cevap anahtarı sayfa verisinde yer alır — kişisel eğitim platformu
  // için kabul edilebilir bir ödünleşim.)
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="text-sm">
        <Link href={`/modules/${mod.slug}`} className="text-zinc-500 hover:text-zinc-300">
          ← {mod.title}
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-50">
          Quiz: {mod.title}
        </h1>
        <p className="mt-1 text-zinc-400">
          {mod.quiz.length} soru · geçme barajı %70 · istediğin kadar tekrar çözebilirsin
        </p>
      </div>
      <QuizRunner moduleSlug={mod.slug} questions={mod.quiz} />
    </div>
  );
}
