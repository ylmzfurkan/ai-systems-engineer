import Link from "next/link";
import { notFound } from "next/navigation";
import { getModule, getModules } from "@/lib/content";
import { MarkdownView } from "@/components/MarkdownView";
import { LessonCompleteButton } from "@/components/LessonCompleteButton";

export function generateStaticParams() {
  return getModules().flatMap((m) =>
    m.lessons.map((l) => ({ slug: m.slug, lesson: l.slug }))
  );
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lesson: string }>;
}) {
  const { slug, lesson } = await params;
  const mod = getModule(slug);
  if (!mod) notFound();
  const l = mod.lessons.find((x) => x.slug === lesson);
  if (!l) notFound();

  const idx = mod.lessons.findIndex((x) => x.slug === l.slug);
  const prev = idx > 0 ? mod.lessons[idx - 1] : null;
  const next = idx < mod.lessons.length - 1 ? mod.lessons[idx + 1] : null;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex items-center justify-between gap-4 text-sm">
        <Link href={`/modules/${mod.slug}`} className="text-zinc-500 hover:text-zinc-300">
          ← {mod.title}
        </Link>
        <span className="font-mono text-zinc-600">
          Ders {l.order}/{mod.lessons.length}
        </span>
      </div>

      <article>
        <MarkdownView content={l.content} />
      </article>

      {l.resources.length > 0 && (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Kaynaklar
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            {l.resources.map((r, i) => (
              <li key={i}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 underline decoration-emerald-400/40 underline-offset-4 hover:decoration-emerald-400"
                >
                  {r.title} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6">
        <LessonCompleteButton moduleSlug={mod.slug} lessonSlug={l.slug} />
        <div className="flex items-center gap-4 text-sm">
          {prev && (
            <Link
              href={`/modules/${mod.slug}/lessons/${prev.slug}`}
              className="text-zinc-400 hover:text-zinc-100"
            >
              ← Önceki ders
            </Link>
          )}
          {next ? (
            <Link
              href={`/modules/${mod.slug}/lessons/${next.slug}`}
              className="rounded-lg bg-zinc-800 px-4 py-2 font-medium text-zinc-100 hover:bg-zinc-700"
            >
              Sonraki ders →
            </Link>
          ) : (
            <Link
              href={`/modules/${mod.slug}/project`}
              className="rounded-lg bg-amber-600/90 px-4 py-2 font-medium text-white hover:bg-amber-500"
            >
              Modül projesine geç →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
