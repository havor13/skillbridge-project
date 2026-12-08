import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

const deny = () => NextResponse.json({ error: "Not allowed" }, { status: 401 });

export async function PATCH(req, { params }) {
  if (!(await isAdmin())) return deny();
  const { id } = await params;
  const b = (await req.json().catch(() => ({}))) || {};
  const data = {};
  if (typeof b.open === "boolean") data.open = b.open;
  if (b.seats !== undefined) {
    const seats = Number.parseInt(b.seats, 10);
    if (!Number.isInteger(seats) || seats < 1 || seats > 500) return NextResponse.json({ error: "Bad seats" }, { status: 400 });
    data.seats = seats;
  }
  if (b.accessCode !== undefined) {
    const code = String(b.accessCode).trim().toUpperCase().slice(0, 40);
    if (code) {
      const clash = await prisma.course.findFirst({ where: { accessCode: code, NOT: { id: Number(id) } } });
      if (clash) return NextResponse.json({ error: "That code is already used by another course." }, { status: 409 });
    }
    data.accessCode = code;
  }
  if (!Object.keys(data).length) return NextResponse.json({ error: "Nothing to change" }, { status: 400 });
  const r = await prisma.course.updateMany({ where: { id: Number(id) }, data });
  if (r.count === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req, { params }) {
  if (!(await isAdmin())) return deny();
  const { id } = await params;
  await prisma.course.deleteMany({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
