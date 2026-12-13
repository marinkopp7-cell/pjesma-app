import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { AUDIO_DIR, getOrder, saveOrder } from "@/lib/store";
import { buildMusicPrompt, generateSong } from "@/lib/music";
import { stripe } from "@/lib/stripe";

export const maxDuration = 300;

// Nakon plaćanja: provjera uplate i izvođenje pjesme u dvije verzije
export async function POST(req: Request) {
  const { id } = await req.json();
  const o = await getOrder(id);
  if (!o) return NextResponse.json({ error: "Nema narudžbe." }, { status: 404 });
  if (o.status === "done" || o.status === "generating") return NextResponse.json(o);

  if (o.status === "draft") {
    if (!stripe || !o.stripeSessionId) return NextResponse.json({ error: "Narudžba nije plaćena." }, { status: 402 });
    const s = await stripe.checkout.sessions.retrieve(o.stripeSessionId);
    if (s.payment_status !== "paid" || s.metadata?.orderId !== o.id) {
      return NextResponse.json({ error: "Plaćanje još nije potvrđeno." }, { status: 402 });
    }
    o.status = "paid";
  }

  o.status = "generating";
  await saveOrder(o);
  try {
    const prompt = buildMusicPrompt(o.request, o.lyrics);
    const results = await Promise.all([generateSong(prompt), generateSong(prompt)]);
    await fs.mkdir(AUDIO_DIR, { recursive: true });
    o.versions = [];
    for (const [i, a] of results.entries()) {
      const file = `${o.id}-v${i + 1}.${a.ext}`;
      await fs.writeFile(path.join(AUDIO_DIR, file), a.data);
      o.versions.push({ file, mime: a.mime });
    }
    o.status = "done";
    o.error = undefined;
  } catch (e: any) {
    o.status = "paid"; // može se ponoviti
    o.error = e.message;
  }
  await saveOrder(o);
  return NextResponse.json(o);
}
