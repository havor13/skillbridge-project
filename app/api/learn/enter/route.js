import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { learnCookie, makeLearnToken } from "@/lib/auth";
import { clientIp, limited } from "@/lib/rateLimit";

export async function POST(req) {
  if (limited("code:" + clientIp(req), 10, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many tries. Please wait 15 minutes." }, { status: 429 });
  }
  const { code } = (await req.json().catch(() => ({}))) || {};
  const c = String(code || "").trim().toUpperCase();
  if (!c) return NextResponse.json({ error: "Please enter your course code." }, { status: 400 });
  const course = await prisma.course.findFirst({ where: { accessCode: c } });
  if (!course) return NextResponse.json({ error: "We couldn’t find that code. Check it and try again." }, { status: 404 });
  const res = NextResponse.json({ ok: true, id: course.id });
  res.cookies.set(learnCookie(course.id), makeLearnToken(course.id), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 30 * 86400,
  });
  return res;
}
