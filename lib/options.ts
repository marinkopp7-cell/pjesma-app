export const OCCASIONS = [
  "Rođendan", "Godišnjica", "Vjenčanje", "Valentinovo", "Za mamu", "Za tatu",
  "Za prijatelja", "Rođenje djeteta", "Umirovljenje", "Isprika", "Samo tako",
];

export const GENRES: { id: string; label: string; style: string }[] = [
  { id: "pop", label: "Pop", style: "modern upbeat pop, catchy chorus" },
  { id: "balada", label: "Pop balada", style: "emotional pop ballad, slow tempo" },
  { id: "tamburica", label: "Tamburica", style: "Croatian tamburica folk band, Slavonian style, lively" },
  { id: "rock", label: "Rock", style: "energetic rock with electric guitars and live drums" },
  { id: "dalmatinska", label: "Dalmatinska / klapa", style: "Dalmatian klapa-inspired song, warm Mediterranean feel" },
  { id: "narodna", label: "Zabavna narodna", style: "Balkan folk-pop party song" },
  { id: "rap", label: "Rap / hip-hop", style: "melodic hip-hop beat with rap verses and sung hook" },
  { id: "country", label: "Country", style: "acoustic country song" },
  { id: "jazz", label: "Jazz / swing", style: "light swing jazz" },
  { id: "djecja", label: "Dječja pjesma", style: "cheerful children's song, simple melody" },
];

export const INSTRUMENTS = [
  { id: "akusticna", label: "Akustična gitara", en: "acoustic guitar" },
  { id: "elektricna", label: "Električna gitara", en: "electric guitar" },
  { id: "klavir", label: "Klavir", en: "piano" },
  { id: "tamburice", label: "Tamburice", en: "tamburica ensemble" },
  { id: "harmonika", label: "Harmonika", en: "accordion" },
  { id: "violina", label: "Violina", en: "violin" },
  { id: "gudaci", label: "Gudači", en: "string section" },
  { id: "bubnjevi", label: "Bubnjevi", en: "drums" },
  { id: "bas", label: "Bas", en: "bass guitar" },
  { id: "sintesajzer", label: "Sintesajzer", en: "synthesizer" },
  { id: "saksofon", label: "Saksofon", en: "saxophone" },
  { id: "mandolina", label: "Mandolina", en: "mandolin" },
];

export const VOICES = [
  { id: "muski", label: "Muški vokal", en: "male lead vocal" },
  { id: "zenski", label: "Ženski vokal", en: "female lead vocal" },
  { id: "duet", label: "Duet", en: "male and female duet" },
];

export const MOODS = ["Romantično", "Veselo", "Emotivno", "Smiješno", "Nostalgično", "Svečano"];

export const TEMPOS = [
  { id: "sporo", label: "Sporo", en: "slow tempo around 70 BPM" },
  { id: "srednje", label: "Srednje", en: "medium tempo around 100 BPM" },
  { id: "brzo", label: "Brzo", en: "fast tempo around 130 BPM" },
];

export type SongRequest = {
  recipientName: string;
  relation: string;
  occasion: string;
  memory: string;
  insideJoke: string;
  message: string;
  mood: string;
  genre: string;
  voice: string;
  tempo: string;
  instruments: string[];
  email: string;
};
