import { NextResponse } from "next/server";
import { writeLyrics } from "@/lib/lyrics";
import { getOrder, newId, saveOrder } from "@/lib/store";
import type { SongRequest } from "@/lib/options";

export const maxDuration = 120;

// Novi upitnik -> Claude piše tekst -> nacrt narudžbe
export async function POST(req: Request) {
  const r = (await req.json()) as SongRequest;
  if (!r.recipientName?.trim() || !r.genre || !r.email?.includes("@")) {
    return NextResponse.json({ error: "Nedostaje ime, žanr ili e-mail." }, { status: 400 });
  }
  try {
    const { title, lyrics } = await writeLyrics(r);
    const order = {
      id: newId(), createdAt: new Date().toISOString(), request: r,
      title, lyrics, status: "draft" as const, versions: [],
    };
    await saveOrder(order);
    return NextResponse.json({ id: order.id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Greška pri pisanju teksta." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const o = await getOrder(id);
  if (!o) return NextResponse.json({ error: "Nema narudžbe." }, { status: 404 });
  return NextResponse.json(o);
}

// Kupac uređuje tekst prije plaćanja
export async function PATCH(req: Request) {
  const { id, title, lyrics } = await req.json();
  const o = await getOrder(id);
  if (!o) return NextResponse.json({ error: "Nema narudžbe." }, { status: 404 });
  if (o.status !== "draft") return NextResponse.json({ error: "Tekst je već zaključan." }, { status: 409 });
  o.title = String(title).slice(0, 120);
  o.lyrics = String(lyrics).slice(0, 4000);
  await saveOrder(o);
  return NextResponse.json({ ok: true });
}
