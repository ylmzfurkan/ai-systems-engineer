"use client";

// Tarayıcıda (localStorage) yaşayan ilerleme deposu.
// Sunucu yok: her cihaz kendi ilerlemesini kalıcı tutar.

import { useSyncExternalStore } from "react";

export const QUIZ_PASS_THRESHOLD = 0.7;
const STORAGE_KEY = "ai-se-progress-v1";

export interface QuizBest {
  score: number;
  total: number;
}

export interface ProgressData {
  lessons: Record<string, string>; // "moduleSlug/lessonSlug" -> ISO tarih
  projectItems: Record<string, string>; // "moduleSlug/itemId" -> ISO tarih
  quizBest: Record<string, QuizBest>; // moduleSlug -> en iyi skor
  activityDates: string[]; // YYYY-MM-DD (streak için)
}

const EMPTY: ProgressData = {
  lessons: {},
  projectItems: {},
  quizBest: {},
  activityDates: [],
};

let cache: ProgressData | null = null;
const listeners = new Set<() => void>();

function load(): ProgressData {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  let loaded: ProgressData;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    loaded = raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    loaded = { ...EMPTY };
  }
  cache = loaded;
  return loaded;
}

function save(next: ProgressData) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // depolama dolu/kapalıysa sessizce geç — state yine de günceller
  }
  listeners.forEach((l) => l());
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function withActivity(data: ProgressData): ProgressData {
  const t = today();
  return data.activityDates.includes(t)
    ? data
    : { ...data, activityDates: [...data.activityDates, t] };
}

// --- yazma işlemleri ---

export function setLessonDone(moduleSlug: string, lessonSlug: string, done: boolean) {
  const data = load();
  const key = `${moduleSlug}/${lessonSlug}`;
  const lessons = { ...data.lessons };
  if (done) lessons[key] = new Date().toISOString();
  else delete lessons[key];
  save(withActivity({ ...data, lessons }));
}

export function setProjectItemDone(moduleSlug: string, itemId: string, done: boolean) {
  const data = load();
  const key = `${moduleSlug}/${itemId}`;
  const projectItems = { ...data.projectItems };
  if (done) projectItems[key] = new Date().toISOString();
  else delete projectItems[key];
  save(withActivity({ ...data, projectItems }));
}

export function recordQuizAttempt(moduleSlug: string, score: number, total: number) {
  const data = load();
  const cur = data.quizBest[moduleSlug];
  const quizBest =
    !cur || score / total > cur.score / cur.total
      ? { ...data.quizBest, [moduleSlug]: { score, total } }
      : data.quizBest;
  save(withActivity({ ...data, quizBest }));
}

// --- okuma (React hook) ---

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useProgress(): ProgressData {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

// --- türetilmiş hesaplar ---

export interface ModuleSummary {
  slug: string;
  order: number;
  title: string;
  description: string;
  contentStatus: string;
  lessonSlugs: string[];
  lessonTitles: string[];
  checklistIds: string[];
  quizCount: number;
}

export interface ModuleProgress {
  lessonsDone: number;
  lessonsTotal: number;
  projectDone: number;
  projectTotal: number;
  quizBest: QuizBest | null;
  quizPassed: boolean;
  percent: number;
  completed: boolean;
}

export function computeModuleProgress(
  mod: ModuleSummary,
  data: ProgressData
): ModuleProgress {
  const lessonsDone = mod.lessonSlugs.filter(
    (l) => data.lessons[`${mod.slug}/${l}`]
  ).length;
  const projectDone = mod.checklistIds.filter(
    (id) => data.projectItems[`${mod.slug}/${id}`]
  ).length;
  const best = data.quizBest[mod.slug] ?? null;
  const quizPassed = best !== null && best.score / best.total >= QUIZ_PASS_THRESHOLD;

  const total = mod.lessonSlugs.length + mod.checklistIds.length + 1;
  const done = lessonsDone + projectDone + (quizPassed ? 1 : 0);
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return {
    lessonsDone,
    lessonsTotal: mod.lessonSlugs.length,
    projectDone,
    projectTotal: mod.checklistIds.length,
    quizBest: best,
    quizPassed,
    percent,
    completed: percent === 100,
  };
}

export function computeStreak(data: ProgressData): number {
  const dates = new Set(data.activityDates);
  if (dates.size === 0) return 0;

  const day = 24 * 60 * 60 * 1000;
  const toKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;

  let cursor = new Date();
  if (!dates.has(toKey(cursor))) cursor = new Date(cursor.getTime() - day);

  let streak = 0;
  while (dates.has(toKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - day);
  }
  return streak;
}
