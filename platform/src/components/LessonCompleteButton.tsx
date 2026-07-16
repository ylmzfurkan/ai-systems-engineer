"use client";

import { setLessonDone, useProgress } from "@/lib/progress-store";

export function LessonCompleteButton({
  moduleSlug,
  lessonSlug,
}: {
  moduleSlug: string;
  lessonSlug: string;
}) {
  const progress = useProgress();
  const done = Boolean(progress.lessons[`${moduleSlug}/${lessonSlug}`]);

  return (
    <button
      onClick={() => setLessonDone(moduleSlug, lessonSlug, !done)}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        done
          ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
          : "bg-emerald-600 text-white hover:bg-emerald-500"
      }`}
    >
      {done ? (
        <>
          <span aria-hidden>✓</span> Tamamlandı — geri al
        </>
      ) : (
        "Dersi tamamladım"
      )}
    </button>
  );
}
