import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminLogin from "@/components/AdminLogin";
import AdminBoard from "@/components/AdminBoard";

export const dynamic = "force-dynamic";
export const metadata = { title: "SkillBridge admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <AdminLogin />;
  const rows = await prisma.request.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
  const data = rows.map((r) => ({
    id: r.id, kind: r.kind, name: r.name, phone: r.phone, item: r.item,
    when_needed: r.whenNeeded, details: r.details, town: r.town, level: r.level,
    status: r.status, created_at: r.createdAt.toISOString(),
  }));
  return <AdminBoard initial={data} />;
}
