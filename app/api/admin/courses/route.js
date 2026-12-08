import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

const clip = (v, n) => String(v ?? "").trim().slice(0, n);

export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  const b = await req.json().catch(() => null);
  const title = clip(b?.title, 120);
  const seats = Number.parseInt(b?.seats, 10);
  if (!title) return NextResponse.json({ error: "Course title is required." }, { status: 400 });
  if (!Number.isInteger(seats) || seats < 1 || seats > 500) {
    return NextResponse.json({ error: "Seats must be a number from 1 to 500." }, { status: 400 });
  }
  const start = b?.startDate ? new Date(b.startDate) : null;
  if (start && Number.isNaN(start.getTime())) return NextResponse.json({ error: "Start date is not valid." }, { status: 400 });
  try {
    const c = await prisma.course.create({ data: { title, description: clip(b?.description, 300), seats, startDate: start } });
    return NextResponse.json({ ok: true, course: { ...c, startDate: c.startDate ? c.startDate.toISOString() : null, createdAt: undefined } });
  } catch (e) {
    if (e.code === "P2002") return NextResponse.json({ error: "A course with that title already exists." }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "Could not save the course." }, { status: 500 });
  }
}
