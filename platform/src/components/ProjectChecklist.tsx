"use client";

import { setProjectItemDone, useProgress } from "@/lib/progress-store";
import type { ChecklistItem } from "@/lib/content";
import { ProgressBar } from "./ProgressBar";

export function ProjectChecklist({
  moduleSlug,
  items,
}: {
  moduleSlug: string;
  items: ChecklistItem[];
}) {
  const progress = useProgress();
  const doneCount = items.filter(
    (i) => progress.projectItems[`${moduleSlug}/${i.id}`]
  ).length;
  const percent = items.length === 0 ? 0 : Math.round((doneCount / items.length) * 100);

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-100">
          Exit criteria{" "}
          <span className="text-sm font-normal text-zinc-500">
            ({doneCount}/{items.length})
          </span>
        </h2>
        <span
          className={`text-sm font-semibold ${
            percent === 100 ? "text-emerald-400" : "text-zinc-400"
          }`}
        >
          %{percent}
        </span>
      </div>
      <ProgressBar percent={percent} className="mb-4" />
      <ul className="space-y-2">
        {items.map((item) => {
          const done = Boolean(progress.projectItems[`${moduleSlug}/${item.id}`]);
          return (
            <li key={item.id}>
              <button
                onClick={() => setProjectItemDone(moduleSlug, item.id, !done)}
                className="flex w-full items-start gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-left transition-colors hover:border-zinc-700"
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs ${
                    done
                      ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                      : "border-zinc-600"
                  }`}
                  aria-hidden
                >
                  {done ? "✓" : ""}
                </span>
                <span
                  className={`text-sm leading-relaxed ${
                    done ? "text-zinc-500 line-through" : "text-zinc-200"
                  }`}
                >
                  {item.text}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {percent === 100 && (
        <p className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          🎉 Tüm exit criteria tamamlandı. Quiz&apos;i de geçtiysen bir sonraki modüle
          geçebilirsin. Journal&apos;a &quot;lessons learned&quot; yazmayı unutma.
        </p>
      )}
    </section>
  );
}
