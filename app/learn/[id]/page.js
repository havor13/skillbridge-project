import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canLearn, isAdmin } from "@/lib/auth";
import CoursePlayer from "@/components/CoursePlayer";

export const dynamic = "force-dynamic";
export const metadata = { title: "SkillBridge lessons", robots: { index: false, follow: false } };

export default async function LearnCourse({ params }) {
  const { id } = await params;
  const cid = Number(id);
  if (!Number.isInteger(cid)) notFound();
  if (!(await canLearn(cid)) && !(await isAdmin())) redirect("/learn");

  const course = await prisma.course.findUnique({
    where: { id: cid },
    include: { modules: { orderBy: { position: "asc" }, include: { lessons: { orderBy: { position: "asc" } } } } },
  });
  if (!course) notFound();

  const data = {
    id: course.id, title: course.title, description: course.description,
    modules: course.modules.map((m) => ({
      id: m.id, title: m.title,
      lessons: m.lessons.map((l) => ({ id: l.id, title: l.title, objective: l.objective, content: l.content, practice: l.practice, quiz: l.quiz })),
    })),
  };
  return <CoursePlayer course={data} />;
}
