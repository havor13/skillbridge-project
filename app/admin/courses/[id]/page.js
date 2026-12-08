import { notFound } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminLogin from "@/components/AdminLogin";
import CourseEditor from "@/components/CourseEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit course", robots: { index: false, follow: false } };

export default async function EditCourse({ params }) {
  if (!(await isAdmin())) return <AdminLogin />;
  const { id } = await params;
  const cid = Number(id);
  if (!Number.isInteger(cid)) notFound();
  const course = await prisma.course.findUnique({
    where: { id: cid },
    include: { modules: { orderBy: { position: "asc" }, include: { lessons: { orderBy: { position: "asc" } } } } },
  });
  if (!course) notFound();
  const data = {
    id: course.id, title: course.title, accessCode: course.accessCode,
    modules: course.modules.map((m) => ({
      id: m.id, title: m.title,
      lessons: m.lessons.map((l) => ({ id: l.id, title: l.title, objective: l.objective, content: l.content, practice: l.practice, quiz: l.quiz })),
    })),
  };
  return <CourseEditor course={data} />;
}
