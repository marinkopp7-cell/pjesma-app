import Anthropic from "@anthropic-ai/sdk";
import { GENRES, type SongRequest } from "./options";

const SYSTEM = `Ti si iskusan hrvatski tekstopisac. Pišeš osobne pjesme po narudžbi na standardnom hrvatskom jeziku (ili dijalektu ako žanr to traži, npr. slavonski za tamburicu, dalmatinski za klapu).
Pravila:
- Pjesma ima strukturu: [Strofa 1], [Refren], [Strofa 2], [Refren], [Most], [Refren]. Oznake piši točno tako, u uglatim zagradama, svaka u svom retku.
- Strofe 4 do 6 stihova, refren 4 stiha koji se lako pamti i sadrži ime osobe.
- Stihovi se rimuju i imaju ujednačen broj slogova kako bi se mogli pjevati.
- Utkaj konkretne detalje iz upitnika (uspomene, internu šalu, poruku), ali prirodno.
- Bez navodnika, bez imena stvarnih izvođača ili citata postojećih pjesama.
- Prvi redak odgovora je samo naslov pjesme (bez oznake "Naslov:"), zatim prazan redak, zatim tekst.`;

function describe(r: SongRequest) {
  const genre = GENRES.find((g) => g.id === r.genre)?.label ?? r.genre;
  return `Za koga: ${r.recipientName} (${r.relation})
Povod: ${r.occasion}
Raspoloženje: ${r.mood}
Žanr: ${genre}
Zajednička uspomena: ${r.memory || "-"}
Interna šala / posebnost: ${r.insideJoke || "-"}
Poruka koju želimo prenijeti: ${r.message || "-"}`;
}

export async function writeLyrics(r: SongRequest): Promise<{ title: string; lyrics: string }> {
  if (!process.env.ANTHROPIC_API_KEY) return demoLyrics(r);

  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium" },
    system: SYSTEM,
    messages: [{ role: "user", content: `Napiši pjesmu prema ovom upitniku:\n\n${describe(r)}` }],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("Tekst nije moguće napisati za ovaj upitnik. Pokušajte promijeniti opis.");
  }
  const text = response.content
    .flatMap((b) => (b.type === "text" ? [b.text] : []))
    .join("")
    .trim();
  const [first, ...rest] = text.split("\n");
  return { title: first.replace(/^#+\s*/, "").trim(), lyrics: rest.join("\n").trim() };
}

function demoLyrics(r: SongRequest) {
  const n = r.recipientName || "ti";
  return {
    title: `Pjesma za ${n}`,
    lyrics: `[Strofa 1]
Sjećam se dana kad sve je počelo,
osmijeh tvoj je jutro razbudio,
${r.memory ? r.memory.slice(0, 60) : "svaki trenutak s tobom bio je lijep"},
i srce moje tad je zapjevalo.

[Refren]
${n}, ${n}, ova pjesma je za tebe,
nosi je vjetar preko neba,
${n}, ${n}, uz tebe sve je lakše,
ti si sve što mi treba.

[Strofa 2]
${r.insideJoke ? r.insideJoke.slice(0, 60) : "Smijemo se stvarima koje znamo samo mi"},
i dani lete kao ptice,
${r.message ? r.message.slice(0, 60) : "hvala ti za svaki dan"},
s tobom sretne su mi sve stranice.

[Refren]
${n}, ${n}, ova pjesma je za tebe,
nosi je vjetar preko neba,
${n}, ${n}, uz tebe sve je lakše,
ti si sve što mi treba.

(DEMO tekst: dodaj ANTHROPIC_API_KEY za pravi tekst.)`,
  };
}
