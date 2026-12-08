import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

const clip = (v, n) => String(v ?? "").trim().slice(0, n);
const text = (v, n) => String(v ?? "").slice(0, n); // long text keeps its line breaks
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
const ok = (x = {}) => NextResponse.json({ ok: true, ...x });

// One endpoint for editing a course outline: modules (weeks) and lessons (sessions).
export async function POST(req) {
  if (!(await isAdmin())) return bad("Not allowed", 401);
  const b = await req.json().catch(() => null);
  if (!b) return bad("Bad request.");
  try {
    switch (b.op) {
      case "addModule": {
        const title = clip(b.title, 120);
        if (!title) return bad("Title is required.");
        const courseId = Number(b.courseId);
        const n = await prisma.module.count({ where: { courseId } });
        const m = await prisma.module.create({ data: { courseId, title, position: n + 1 } });
        return ok({ module: { ...m, lessons: [] } });
      }
      case "renameModule": {
        const title = clip(b.title, 120);
        if (!title) return bad("Title is required.");
        await prisma.module.updateMany({ where: { id: Number(b.id) }, data: { title } });
        return ok();
      }
      case "deleteModule":
        await prisma.module.deleteMany({ where: { id: Number(b.id) } });
        return ok();
      case "addLesson": {
        const title = clip(b.title, 150);
        if (!title) return bad("Title is required.");
        const moduleId = Number(b.moduleId);
        const n = await prisma.lesson.count({ where: { moduleId } });
        const l = await prisma.lesson.create({ data: { moduleId, title, position: n + 1 } });
        return ok({ lesson: l });
      }
      case "saveLesson": {
        const title = clip(b.title, 150);
        if (!title) return bad("Lesson title is required.");
        await prisma.lesson.updateMany({
          where: { id: Number(b.id) },
          data: { title, objective: clip(b.objective, 300), content: text(b.content, 20000), practice: text(b.practice, 5000), quiz: text(b.quiz, 5000) },
        });
        return ok();
      }
      case "deleteLesson":
        await prisma.lesson.deleteMany({ where: { id: Number(b.id) } });
        return ok();
      default:
        return bad("Unknown action.");
    }
  } catch (e) {
    console.error(e);
    return bad("Could not save.", 500);
  }
}
