"use client";

import Link from "next/link";
import {
  computeModuleProgress,
  useProgress,
  QUIZ_PASS_THRESHOLD,
  type ModuleSummary,
} from "@/lib/progress-store";
import { ProgressBar } from "./ProgressBar";

export interface ModuleDetailData {
  summary: ModuleSummary;
  goals: string[];
  lessons: { slug: string; title: string; order: number; summary: string; isStub: boolean }[];
  projectTitle: string;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}

export function ModuleDetailClient({ detail }: { detail: ModuleDetailData }) {
  const data = useProgress();
  const mod = detail.summary;
  const p = computeModuleProgress(mod, data);
  const best = p.quizBest;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-300">
          ← Dashboard
        </Link>
        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-sm text-zinc-500">
              Modül {String(mod.order).padStart(2, "0")}
              {mod.contentStatus === "outline" && (
                <span className="ml-2 rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
                  taslak içerik — bu modüle yaklaşınca tam içerik hazırlanacak
                </span>
              )}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-50">
              {mod.title}
            </h1>
            <p className="mt-2 max-w-2xl text-zinc-400">{mod.description}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className={`text-3xl font-bold ${p.completed ? "text-emerald-400" : "text-zinc-100"}`}>
              {p.completed ? "✓" : `%${p.percent}`}
            </p>
          </div>
        </div>
        <ProgressBar percent={p.percent} className="mt-4" />
      </div>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Modül hedefleri
        </h2>
        <ul className="mt-3 space-y-1.5 text-sm text-zinc-300">
          {detail.goals.map((g, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-emerald-500" aria-hidden>▸</span>
              {g}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold tracking-tight text-zinc-100">
          Dersler{" "}
          <span className="text-sm font-normal text-zinc-500">
            ({p.lessonsDone}/{p.lessonsTotal})
          </span>
        </h2>
        <ol className="space-y-2">
          {detail.lessons.map((l) => {
            const done = Boolean(data.lessons[`${mod.slug}/${l.slug}`]);
            return (
              <li key={l.slug}>
                <Link
                  href={`/modules/${mod.slug}/lessons/${l.slug}`}
                  className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900/40 px-5 py-4 transition-colors hover:border-zinc-600"
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
                      done
                        ? "bg-emerald-500 text-zinc-950"
                        : "border border-zinc-700 text-zinc-400"
                    }`}
                  >
                    {done ? "✓" : l.order}
                  </span>
                  <div className="min-w-0">
                    <p className={`font-medium ${done ? "text-zinc-400" : "text-zinc-100"}`}>
                      {l.title}
                      {l.isStub && (
                        <span className="ml-2 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-500">
                          taslak
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-zinc-500">{l.summary}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Link
          href={`/modules/${mod.slug}/project`}
          className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 transition-colors hover:border-zinc-600"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-amber-400">
            Modül projesi
          </p>
          <p className="mt-1 font-semibold text-zinc-100">{detail.projectTitle}</p>
          <p className="mt-2 text-sm text-zinc-500">
            {p.projectDone}/{p.projectTotal} exit criteria tamamlandı
          </p>
          <ProgressBar
            percent={p.projectTotal === 0 ? 0 : Math.round((p.projectDone / p.projectTotal) * 100)}
            className="mt-3"
          />
        </Link>
        <Link
          href={`/modules/${mod.slug}/quiz`}
          className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 transition-colors hover:border-zinc-600"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-sky-400">Quiz</p>
          <p className="mt-1 font-semibold text-zinc-100">
            {mod.quizCount} soru — geçme barajı %{Math.round(QUIZ_PASS_THRESHOLD * 100)}
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            {best
              ? `En iyi skor: ${best.score}/${best.total} ${p.quizPassed ? "✓ geçildi" : "— henüz geçilmedi"}`
              : "Henüz denenmedi"}
          </p>
        </Link>
      </section>

      <nav className="flex items-center justify-between border-t border-zinc-800 pt-6 text-sm">
        {detail.prev ? (
          <Link href={`/modules/${detail.prev.slug}`} className="text-zinc-400 hover:text-zinc-100">
            ← {detail.prev.title}
          </Link>
        ) : (
          <span />
        )}
        {detail.next && (
          <Link href={`/modules/${detail.next.slug}`} className="text-zinc-400 hover:text-zinc-100">
            {detail.next.title} →
          </Link>
        )}
      </nav>
    </div>
  );
}
