import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const CONTENT_DIR =
  process.env.CONTENT_DIR ??
  path.resolve(process.cwd(), "..", "content", "modules");

export interface Resource {
  title: string;
  url: string;
}

export interface Lesson {
  slug: string;
  title: string;
  order: number;
  summary: string;
  resources: Resource[];
  content: string;
  isStub: boolean;
}

export interface ChecklistItem {
  id: string;
  text: string;
}

export interface Project {
  title: string;
  checklist: ChecklistItem[];
  body: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Module {
  slug: string;
  order: number;
  title: string;
  description: string;
  contentStatus: "ready" | "outline";
  goals: string[];
  lessons: Lesson[];
  project: Project;
  quiz: QuizQuestion[];
}

const STUB_MARKER = "Bu dersin tam içeriği henüz hazırlanmadı";

function loadLessons(moduleDir: string): Lesson[] {
  const lessonsDir = path.join(moduleDir, "lessons");
  if (!fs.existsSync(lessonsDir)) return [];
  return fs
    .readdirSync(lessonsDir)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(lessonsDir, file), "utf-8");
      const { data, content } = matter(raw);
      return {
        slug: file.replace(/\.md$/, ""),
        title: data.title as string,
        order: data.order as number,
        summary: (data.summary as string) ?? "",
        resources: (data.resources as Resource[]) ?? [],
        content,
        isStub: content.includes(STUB_MARKER),
      };
    })
    .sort((a, b) => a.order - b.order);
}

function loadProject(moduleDir: string): Project {
  const raw = fs.readFileSync(path.join(moduleDir, "project.md"), "utf-8");
  const { data, content } = matter(raw);
  return {
    title: data.title as string,
    checklist: (data.checklist as ChecklistItem[]) ?? [],
    body: content,
  };
}

export function getModules(): Module[] {
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((d) => fs.existsSync(path.join(CONTENT_DIR, d, "module.json")))
    .map((dir) => {
      const moduleDir = path.join(CONTENT_DIR, dir);
      const meta = JSON.parse(
        fs.readFileSync(path.join(moduleDir, "module.json"), "utf-8")
      );
      const quiz = JSON.parse(
        fs.readFileSync(path.join(moduleDir, "quiz.json"), "utf-8")
      );
      return {
        ...meta,
        lessons: loadLessons(moduleDir),
        project: loadProject(moduleDir),
        quiz: quiz.questions as QuizQuestion[],
      } as Module;
    })
    .sort((a, b) => a.order - b.order);
}

export function getModule(slug: string): Module | undefined {
  return getModules().find((m) => m.slug === slug);
}

// Client component'lere geçirilecek hafif, serileştirilebilir özet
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

export function toSummary(m: Module): ModuleSummary {
  return {
    slug: m.slug,
    order: m.order,
    title: m.title,
    description: m.description,
    contentStatus: m.contentStatus,
    lessonSlugs: m.lessons.map((l) => l.slug),
    lessonTitles: m.lessons.map((l) => l.title),
    checklistIds: m.project.checklist.map((c) => c.id),
    quizCount: m.quiz.length,
  };
}
