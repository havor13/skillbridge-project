import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminLogin from "@/components/AdminLogin";
import CoursesAdmin from "@/components/CoursesAdmin";

export const dynamic = "force-dynamic";
export const metadata = { title: "SkillBridge courses", robots: { index: false, follow: false } };

export default async function CoursesPage() {
  if (!(await isAdmin())) return <AdminLogin />;
  const rows = await prisma.course.findMany({ orderBy: { createdAt: "asc" } });
  const counts = await prisma.request.groupBy({ by: ["item"], where: { kind: "training" }, _count: { _all: true } });
  const taken = Object.fromEntries(counts.map((c) => [c.item, c._count._all]));
  const data = rows.map((c) => ({
    id: c.id, title: c.title, description: c.description, seats: c.seats, open: c.open,
    startDate: c.startDate ? c.startDate.toISOString().slice(0, 10) : "",
    registered: taken[c.title] || 0,
  }));
  return <CoursesAdmin initial={data} />;
}
