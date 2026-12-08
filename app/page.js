import PublicApp from "@/components/PublicApp";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Page() {
  let courses = [];
  try {
    const rows = await prisma.course.findMany({ where: { open: true }, orderBy: { createdAt: "asc" } });
    const counts = await prisma.request.groupBy({ by: ["item"], where: { kind: "training" }, _count: { _all: true } });
    const taken = Object.fromEntries(counts.map((c) => [c.item, c._count._all]));
    courses = rows.map((c) => ({
      n: c.title,
      d: c.description,
      i: "trn",
      start: c.startDate ? c.startDate.toISOString() : null,
      left: Math.max(0, c.seats - (taken[c.title] || 0)),
    }));
  } catch (e) {
    console.error(e); // if the database is down, the page falls back to the built-in course list
  }
  return <PublicApp courses={courses} />;
}
