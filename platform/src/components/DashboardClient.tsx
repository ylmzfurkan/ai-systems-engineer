"use client";

import Link from "next/link";
import {
  computeModuleProgress,
  computeStreak,
  useProgress,
  type ModuleSummary,
} from "@/lib/progress-store";
import { ProgressBar } from "./ProgressBar";

export function DashboardClient({ modules }: { modules: ModuleSummary[] }) {
  const data = useProgress();
  const streak = computeStreak(data);
  const progress = modules.map((m) => computeModuleProgress(m, data));

  const totalUnits = progress.reduce(
    (s, p) => s + p.lessonsTotal + p.projectTotal + 1,
    0
  );
  const doneUnits = progress.reduce(
    (s, p) => s + p.lessonsDone + p.projectDone + (p.quizPassed ? 1 : 0),
    0
  );
  const overallPercent = totalUnits === 0 ? 0 : Math.round((doneUnits / totalUnits) * 100);
  const completedModules = progress.filter((p) => p.completed).length;

  const activeIdx = progress.findIndex((p) => !p.completed);
  const activeModule = activeIdx >= 0 ? modules[activeIdx] : null;
  const nextLessonIdx = activeModule
    ? activeModule.lessonSlugs.findIndex(
        (l) => !data.lessons[`${activeModule.slug}/${l}`]
      )
    : -1;

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50">
          Merhaba Furkan 👋
        </h1>
        <p className="mt-1 text-zinc-400">
          Hedef: şirketlerin gerçek problemlerini çözen AI sistemleri kuran mühendis olmak.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
            <p className="text-sm text-zinc-500">Genel ilerleme</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-zinc-50">
              %{overallPercent}
            </p>
            <ProgressBar percent={overallPercent} className="mt-3" />
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
            <p className="text-sm text-zinc-500">Tamamlanan modül</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-zinc-50">
              {completedModules}
              <span className="text-lg font-medium text-zinc-500"> / {modules.length}</span>
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
            <p className="text-sm text-zinc-500">Streak</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-zinc-50">
              {streak} <span className="text-lg font-medium text-zinc-500">gün</span>
              {streak >= 3 && " 🔥"}
            </p>
          </div>
        </div>

        {activeModule && (
          <Link
            href={
              nextLessonIdx >= 0
                ? `/modules/${activeModule.slug}/lessons/${activeModule.lessonSlugs[nextLessonIdx]}`
                : `/modules/${activeModule.slug}`
            }
            className="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 transition-colors hover:bg-emerald-500/10"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
                Kaldığın yerden devam et
              </p>
              <p className="mt-1 font-semibold text-zinc-50">
                {activeModule.title}
                {nextLessonIdx >= 0 && (
                  <span className="font-normal text-zinc-400">
                    {" "}— {activeModule.lessonTitles[nextLessonIdx]}
                  </span>
                )}
              </p>
            </div>
            <span className="text-2xl text-emerald-400" aria-hidden>
              →
            </span>
          </Link>
        )}
      </section>

      <section id="modules">
        <h2 className="mb-4 text-lg font-semibold tracking-tight text-zinc-100">
          Modüller
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {modules.map((m, i) => {
            const p = progress[i];
            const isActive = i === activeIdx;
            return (
              <Link
                key={m.slug}
                href={`/modules/${m.slug}`}
                className={`group rounded-xl border p-5 transition-colors ${
                  p.completed
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : isActive
                      ? "border-zinc-600 bg-zinc-900/60 hover:border-zinc-500"
                      : "border-zinc-800 bg-zinc-900/30 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-zinc-500">
                      Modül {String(m.order).padStart(2, "0")}
                      {m.contentStatus === "outline" && (
                        <span className="ml-2 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                          taslak içerik
                        </span>
                      )}
                    </p>
                    <h3 className="mt-1 font-semibold text-zinc-100 group-hover:text-white">
                      {m.title}
                    </h3>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-semibold ${
                      p.completed ? "text-emerald-400" : "text-zinc-400"
                    }`}
                  >
                    {p.completed ? "✓" : `%${p.percent}`}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-zinc-500">{m.description}</p>
                <ProgressBar percent={p.percent} className="mt-4" />
                <p className="mt-2 text-xs text-zinc-600">
                  {p.lessonsDone}/{p.lessonsTotal} ders · {p.projectDone}/{p.projectTotal}{" "}
                  proje adımı · quiz {p.quizPassed ? "✓" : "—"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
