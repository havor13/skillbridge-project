import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const KINDS = ["service", "training"];
const clip = (v, n) => String(v ?? "").trim().slice(0, n);

export async function POST(req) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  if (b.website) return NextResponse.json({ ok: true }); // honeypot: bots fill this in

  const kind = clip(b.kind, 20), name = clip(b.name, 100), phone = clip(b.phone, 40), item = clip(b.item, 150);
  if (!KINDS.includes(kind) || !name || !phone || !item) {
    return NextResponse.json({ error: "Name, phone and item are required." }, { status: 400 });
  }

  try {
    const r = await prisma.request.create({
      data: {
        kind, name, phone, item,
        whenNeeded: clip(b.when, 100),
        details: clip(b.details, 2000),
        town: clip(b.town, 100),
        level: clip(b.level, 60),
      },
      select: { id: true },
    });
    return NextResponse.json({ ok: true, id: r.id });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not save. Please try again." }, { status: 500 });
  }
}
