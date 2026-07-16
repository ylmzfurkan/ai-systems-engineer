import { notFound } from "next/navigation";
import { getModule, getModules, toSummary } from "@/lib/content";
import { ModuleDetailClient } from "@/components/ModuleDetailClient";

export function generateStaticParams() {
  return getModules().map((m) => ({ slug: m.slug }));
}

export default async function ModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mod = getModule(slug);
  if (!mod) notFound();

  const modules = getModules();
  const idx = modules.findIndex((m) => m.slug === mod.slug);
  const prev = idx > 0 ? modules[idx - 1] : null;
  const next = idx < modules.length - 1 ? modules[idx + 1] : null;

  return (
    <ModuleDetailClient
      detail={{
        summary: toSummary(mod),
        goals: mod.goals,
        lessons: mod.lessons.map((l) => ({
          slug: l.slug,
          title: l.title,
          order: l.order,
          summary: l.summary,
          isStub: l.isStub,
        })),
        projectTitle: mod.project.title,
        prev: prev ? { slug: prev.slug, title: prev.title } : null,
        next: next ? { slug: next.slug, title: next.title } : null,
      }}
    />
  );
}
