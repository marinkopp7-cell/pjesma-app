"use client";
import { useState } from "react";
import { GENRES, INSTRUMENTS, MOODS, OCCASIONS, TEMPOS, VOICES, type SongRequest } from "@/lib/options";

const EMPTY: SongRequest = {
  recipientName: "", relation: "", occasion: "", memory: "", insideJoke: "", message: "",
  mood: "", genre: "", voice: "", tempo: "srednje", instruments: [], email: "",
};

function Chips({ items, value, onPick }: { items: { id: string; label: string }[]; value: string | string[]; onPick: (id: string) => void }) {
  const on = (id: string) => (Array.isArray(value) ? value.includes(id) : value === id);
  return (
    <div className="chips">
      {items.map((i) => (
        <button type="button" key={i.id} className={`chip ${on(i.id) ? "on" : ""}`} onClick={() => onPick(i.id)}>{i.label}</button>
      ))}
    </div>
  );
}
const asItems = (arr: string[]) => arr.map((s) => ({ id: s, label: s }));

export default function Nova() {
  const [r, setR] = useState<SongRequest>(EMPTY);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof SongRequest, v: any) => setR((p) => ({ ...p, [k]: v }));
  const toggleInstr = (id: string) =>
    set("instruments", r.instruments.includes(id) ? r.instruments.filter((x) => x !== id) : [...r.instruments, id].slice(-5));

  const steps = [
    {
      title: "Za koga je pjesma?",
      ok: r.recipientName.trim() && r.occasion,
      body: (
        <>
          <label>Ime osobe <span className="hint">(kako je zoveš, može i nadimak)</span></label>
          <input value={r.recipientName} onChange={(e) => set("recipientName", e.target.value)} placeholder="npr. Ana" />
          <label>Tko ti je ta osoba?</label>
          <input value={r.relation} onChange={(e) => set("relation", e.target.value)} placeholder="npr. supruga, najbolji prijatelj, mama" />
          <label>Povod</label>
          <Chips items={asItems(OCCASIONS)} value={r.occasion} onPick={(v) => set("occasion", v)} />
        </>
      ),
    },
    {
      title: "Ispričaj nam vašu priču",
      ok: r.memory.trim().length > 5 || r.message.trim().length > 5,
      body: (
        <>
          <label>Omiljena zajednička uspomena</label>
          <textarea value={r.memory} onChange={(e) => set("memory", e.target.value)} placeholder="Gdje ste se upoznali, nezaboravno putovanje, poseban trenutak…" />
          <label>Interna šala ili nešto po čemu je ta osoba posebna <span className="hint">(neobavezno)</span></label>
          <textarea value={r.insideJoke} onChange={(e) => set("insideJoke", e.target.value)} placeholder="Nadimak, navika, omiljena izreka…" />
          <label>Što joj/mu želiš poručiti?</label>
          <textarea value={r.message} onChange={(e) => set("message", e.target.value)} placeholder="Hvala ti što…, volim te jer…" />
        </>
      ),
    },
    {
      title: "Kako pjesma treba zvučati?",
      ok: r.genre && r.voice && r.mood,
      body: (
        <>
          <label>Žanr</label>
          <Chips items={GENRES} value={r.genre} onPick={(v) => set("genre", v)} />
          <label>Glas</label>
          <Chips items={VOICES} value={r.voice} onPick={(v) => set("voice", v)} />
          <label>Raspoloženje</label>
          <Chips items={asItems(MOODS)} value={r.mood} onPick={(v) => set("mood", v)} />
          <label>Tempo</label>
          <Chips items={TEMPOS} value={r.tempo} onPick={(v) => set("tempo", v)} />
        </>
      ),
    },
    {
      title: "Odaberi instrumente",
      ok: true,
      body: (
        <>
          <p className="hint">Do 5 instrumenata. Ako ništa ne odabereš, prilagodit ćemo ih žanru.</p>
          <Chips items={INSTRUMENTS} value={r.instruments} onPick={toggleInstr} />
        </>
      ),
    },
    {
      title: "Gotovo! Kamo da pošaljemo pjesmu?",
      ok: /\S+@\S+\.\S+/.test(r.email),
      body: (
        <>
          <label>E-mail adresa</label>
          <input type="email" value={r.email} onChange={(e) => set("email", e.target.value)} placeholder="ime@primjer.hr" />
          <p className="hint">Sad ćemo napisati tekst. Možeš ga pročitati i urediti prije plaćanja.</p>
        </>
      ),
    },
  ];

  async function submit() {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      location.href = `/narudzba/${j.id}`;
    } catch (e: any) {
      setErr(e.message || "Nešto nije u redu, pokušaj ponovno."); setBusy(false);
    }
  }

  const s = steps[step];
  if (busy) {
    return (
      <main className="wrap" style={{ textAlign: "center" }}>
        <h2>Pišemo tekst za {r.recipientName}…</h2>
        <div className="spinner" />
        <p className="hint">Obično traje manje od minute.</p>
      </main>
    );
  }
  return (
    <main className="wrap">
      <div className="hint">Korak {step + 1} od {steps.length}</div>
      <div className="progress"><div style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      <div className="card">
        <h2>{s.title}</h2>
        {s.body}
        {err && <div className="err">{err}</div>}
        <div className="row">
          <button className="btn ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Natrag</button>
          {step < steps.length - 1 ? (
            <button className="btn" disabled={!s.ok} onClick={() => setStep(step + 1)}>Dalje</button>
          ) : (
            <button className="btn" disabled={!s.ok} onClick={submit}>Napiši tekst</button>
          )}
        </div>
      </div>
    </main>
  );
}
