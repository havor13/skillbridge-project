import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

const STATUSES = ["new", "quoted", "in_progress", "done"];
const deny = () => NextResponse.json({ error: "Not allowed" }, { status: 401 });

export async function PATCH(req, { params }) {
  if (!(await isAdmin())) return deny();
  const { id } = await params;
  const { status } = (await req.json().catch(() => ({}))) || {};
  if (!STATUSES.includes(status)) return NextResponse.json({ error: "Bad status" }, { status: 400 });
  const r = await prisma.request.updateMany({ where: { id: Number(id) }, data: { status } });
  if (r.count === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req, { params }) {
  if (!(await isAdmin())) return deny();
  const { id } = await params;
  await prisma.request.deleteMany({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
