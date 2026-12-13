import { promises as fs } from "fs";
import path from "path";
import { AUDIO_DIR } from "@/lib/store";

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  if (!/^[A-Za-z0-9_-]+-v\d\.(mp3|wav)$/.test(file)) return new Response("Ne postoji", { status: 404 });
  try {
    const data = await fs.readFile(path.join(AUDIO_DIR, file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": file.endsWith(".wav") ? "audio/wav" : "audio/mpeg",
        "Content-Disposition": `inline; filename="${file}"`,
      },
    });
  } catch {
    return new Response("Ne postoji", { status: 404 });
  }
}
