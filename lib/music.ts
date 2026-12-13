import { GENRES, INSTRUMENTS, TEMPOS, VOICES, type SongRequest } from "./options";

export type Audio = { data: Buffer; mime: string; ext: string };

export function buildMusicPrompt(r: SongRequest, lyrics: string) {
  const genre = GENRES.find((g) => g.id === r.genre)?.style ?? r.genre;
  const voice = VOICES.find((v) => v.id === r.voice)?.en ?? "lead vocal";
  const tempo = TEMPOS.find((t) => t.id === r.tempo)?.en ?? "";
  const instruments = r.instruments
    .map((id) => INSTRUMENTS.find((i) => i.id === id)?.en)
    .filter(Boolean)
    .join(", ");
  // Oznake sekcija prevodimo u engleske tagove koje model prepoznaje.
  const tagged = lyrics
    .replace(/\[Strofa\s*(\d*)\]/gi, (_m, n) => `[Verse${n ? " " + n : ""}]`)
    .replace(/\[Refren\]/gi, "[Chorus]")
    .replace(/\[Most\]/gi, "[Bridge]");
  return `A full-length ${genre} song sung in Croatian with a ${voice}, ${tempo}. Mood: ${r.mood}.
Instrumentation: ${instruments || "fitting the genre"}.
Clear, intelligible Croatian vocals. Sing exactly these lyrics:

${tagged}`;
}

/** Generira jednu verziju pjesme. Provider: Google Lyria 3.5 (Gemini API). */
export async function generateSong(prompt: string): Promise<Audio> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return demoTone();

  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ model: process.env.LYRIA_MODEL || "lyria-3.5", input: prompt }),
  });
  if (!res.ok) throw new Error(`Lyria greška ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json: any = await res.json();
  const blocks: any[] = (json.steps ?? [])
    .filter((s: any) => s.type === "model_output")
    .flatMap((s: any) => s.content ?? []);
  const audio = blocks.find((b) => b.type === "audio") ?? json.output_audio;
  if (!audio?.data) throw new Error("Lyria nije vratila zvuk.");
  const mime = audio.mime_type || audio.mimeType || "audio/mpeg";
  return { data: Buffer.from(audio.data, "base64"), mime, ext: mime.includes("wav") ? "wav" : "mp3" };
}

// Probni zvuk (kratka melodija) kad nema API ključa, da se tijek može isprobati.
function demoTone(): Audio {
  const rate = 22050;
  const notes = [262, 294, 330, 349, 392, 392, 440, 392, 349, 330, 294, 262];
  const per = Math.floor(rate * 0.35);
  const samples = notes.length * per;
  const buf = Buffer.alloc(44 + samples * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + samples * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(samples * 2, 40);
  notes.forEach((f, n) => {
    for (let i = 0; i < per; i++) {
      const env = Math.min(1, i / 400) * Math.min(1, (per - i) / 800);
      const v = Math.sin((2 * Math.PI * f * i) / rate) * 0.3 * env;
      buf.writeInt16LE(Math.round(v * 32767), 44 + (n * per + i) * 2);
    }
  });
  return { data: buf, mime: "audio/wav", ext: "wav" };
}
