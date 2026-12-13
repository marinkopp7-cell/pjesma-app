import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { SongRequest } from "./options";

// Jednostavna pohrana narudžbi u JSON datoteke (dovoljno za prototip;
// za produkciju zamijeniti bazom, npr. Postgres).
const DIR = path.join(process.cwd(), "data", "orders");
export const AUDIO_DIR = path.join(process.cwd(), "data", "audio");

export type Order = {
  id: string;
  createdAt: string;
  request: SongRequest;
  title: string;
  lyrics: string;
  status: "draft" | "paid" | "generating" | "done" | "failed";
  stripeSessionId?: string;
  versions: { file: string; mime: string }[];
  error?: string;
};

export function newId() {
  return crypto.randomBytes(9).toString("base64url");
}

function safe(id: string) {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(id)) throw new Error("Neispravan ID");
  return id;
}

export async function saveOrder(o: Order) {
  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(path.join(DIR, `${safe(o.id)}.json`), JSON.stringify(o, null, 2));
}

export async function getOrder(id: string): Promise<Order | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(DIR, `${safe(id)}.json`), "utf8"));
  } catch {
    return null;
  }
}
