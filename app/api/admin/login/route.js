import { NextResponse } from "next/server";
import { passwordOk, makeToken, COOKIE } from "@/lib/auth";
import { clientIp, limited } from "@/lib/rateLimit";

export async function POST(req) {
  if (limited("login:" + clientIp(req), 8, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many attempts. Wait 15 minutes." }, { status: 429 });
  }
  const { password } = (await req.json().catch(() => ({}))) || {};
  if (!passwordOk(password)) return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, makeToken(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 604800,
  });
  return res;
}
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
