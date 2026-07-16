import Link from "next/link";
import { notFound } from "next/navigation";
import { getModule, getModules } from "@/lib/content";
import { MarkdownView } from "@/components/MarkdownView";
import { ProjectChecklist } from "@/components/ProjectChecklist";

export function generateStaticParams() {
  return getModules().map((m) => ({ slug: m.slug }));
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mod = getModule(slug);
  if (!mod) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="text-sm">
        <Link href={`/modules/${mod.slug}`} className="text-zinc-500 hover:text-zinc-300">
          ← {mod.title}
        </Link>
      </div>

      <article>
        <MarkdownView content={mod.project.body} />
      </article>

      <ProjectChecklist moduleSlug={mod.slug} items={mod.project.checklist} />
    </div>
  );
}
