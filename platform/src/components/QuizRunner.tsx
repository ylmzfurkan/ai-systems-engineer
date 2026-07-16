"use client";

import { useState } from "react";
import { recordQuizAttempt, QUIZ_PASS_THRESHOLD } from "@/lib/progress-store";
import type { QuizQuestion } from "@/lib/content";

interface QuizResult {
  score: number;
  total: number;
  passed: boolean;
}

export function QuizRunner({
  moduleSlug,
  questions,
}: {
  moduleSlug: string;
  questions: QuizQuestion[];
}) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    Array(questions.length).fill(null)
  );
  const [result, setResult] = useState<QuizResult | null>(null);

  const allAnswered = answers.every((a) => a !== null);

  function select(optionIndex: number) {
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = optionIndex;
      return next;
    });
  }

  function submit() {
    const score = questions.filter((q, i) => answers[i] === q.answer).length;
    const total = questions.length;
    recordQuizAttempt(moduleSlug, score, total);
    setResult({ score, total, passed: score / total >= QUIZ_PASS_THRESHOLD });
  }

  function retry() {
    setResult(null);
    setAnswers(Array(questions.length).fill(null));
    setCurrent(0);
  }

  if (result) {
    const pct = Math.round((result.score / result.total) * 100);
    return (
      <div className="space-y-6">
        <div
          className={`rounded-xl border p-6 text-center ${
            result.passed
              ? "border-emerald-500/40 bg-emerald-500/10"
              : "border-amber-500/40 bg-amber-500/10"
          }`}
        >
          <p className="text-4xl font-bold tracking-tight text-zinc-50">
            {result.score}/{result.total}
          </p>
          <p className={`mt-2 font-medium ${result.passed ? "text-emerald-400" : "text-amber-400"}`}>
            {result.passed
              ? `%${pct} — Quiz geçildi 🎉`
              : `%${pct} — Geçmek için %70 gerekli. Yanlışları incele ve tekrar dene.`}
          </p>
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => {
            const correct = answers[i] === q.answer;
            return (
              <div
                key={q.id}
                className={`rounded-xl border p-5 ${
                  correct ? "border-zinc-800 bg-zinc-900/40" : "border-red-500/30 bg-red-500/5"
                }`}
              >
                <p className="font-medium text-zinc-100">
                  <span className={correct ? "text-emerald-400" : "text-red-400"}>
                    {correct ? "✓" : "✗"}
                  </span>{" "}
                  {i + 1}. {q.question}
                </p>
                <div className="mt-3 space-y-1.5 text-sm">
                  {q.options.map((opt, oi) => (
                    <p
                      key={oi}
                      className={
                        oi === q.answer
                          ? "text-emerald-400"
                          : oi === answers[i] && !correct
                            ? "text-red-400 line-through"
                            : "text-zinc-500"
                      }
                    >
                      {oi === q.answer ? "✓ " : oi === answers[i] && !correct ? "✗ " : "· "}
                      {opt}
                    </p>
                  ))}
                </div>
                {!correct && (
                  <p className="mt-3 rounded-lg bg-zinc-800/60 p-3 text-sm leading-relaxed text-zinc-300">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <button
          onClick={retry}
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-100 transition-colors hover:bg-zinc-700"
        >
          Tekrar çöz
        </button>
      </div>
    );
  }

  const q = questions[current];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-sm text-zinc-500">
        <span>
          Soru {current + 1} / {questions.length}
        </span>
        <span>{answers.filter((a) => a !== null).length} cevaplandı</span>
      </div>

      <div className="flex gap-1.5">
        {questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i === current
                ? "bg-emerald-400"
                : answers[i] !== null
                  ? "bg-emerald-700"
                  : "bg-zinc-800"
            }`}
            aria-label={`Soru ${i + 1}`}
          />
        ))}
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
        <p className="text-lg font-medium leading-relaxed text-zinc-50">{q.question}</p>
        <div className="mt-5 space-y-2">
          {q.options.map((opt, oi) => (
            <button
              key={oi}
              onClick={() => select(oi)}
              className={`w-full rounded-lg border px-4 py-3 text-left text-sm leading-relaxed transition-colors ${
                answers[current] === oi
                  ? "border-emerald-500 bg-emerald-500/10 text-zinc-50"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-600"
              }`}
            >
              <span className="mr-2 font-mono text-zinc-500">
                {String.fromCharCode(65 + oi)}.
              </span>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={current === 0}
          className="rounded-lg px-4 py-2 text-sm text-zinc-400 transition-colors hover:text-zinc-100 disabled:opacity-30"
        >
          ← Önceki
        </button>
        {current < questions.length - 1 ? (
          <button
            onClick={() => setCurrent((c) => c + 1)}
            className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-100 transition-colors hover:bg-zinc-700"
          >
            Sonraki →
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={!allAnswered}
            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-40"
          >
            Quiz&apos;i bitir
          </button>
        )}
      </div>
      {!allAnswered && current === questions.length - 1 && (
        <p className="text-right text-xs text-zinc-500">
          Bitirmeden önce tüm soruları cevapla.
        </p>
      )}
    </div>
  );
}
