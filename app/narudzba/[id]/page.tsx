"use client";
import { use, useCallback, useEffect, useState } from "react";
import type { Order } from "@/lib/store";

export default function NarudzbaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [o, setO] = useState<Order | null>(null);
  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/order?id=${id}`);
    if (res.ok) { const j = await res.json(); setO(j); setTitle(j.title); setLyrics(j.lyrics); return j as Order; }
    setErr("Narudžba nije pronađena."); return null;
  }, [id]);

  const generate = useCallback(async () => {
    setErr("");
    setO((p) => (p ? { ...p, status: "generating" } : p));
    const res = await fetch("/api/song", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    const j = await res.json();
    if (!res.ok) { setErr(j.error); await load(); return; }
    setO(j);
    if (j.error) setErr(j.error);
  }, [id, load]);

  useEffect(() => {
    load().then((j) => {
      if (!j) return;
      const paidReturn = new URLSearchParams(location.search).has("session_id");
      if (j.status === "paid" || (j.status === "draft" && paidReturn)) generate();
    });
  }, [load, generate]);

  useEffect(() => {
    if (o?.status !== "generating") return;
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [o?.status, load]);

  async function save() {
    setBusy(true);
    await fetch("/api/order", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, title, lyrics }) });
    await load(); setEdit(false); setBusy(false);
  }
  async function pay() {
    setBusy(true); setErr("");
    if (edit) await save();
    const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    const j = await res.json();
    if (!res.ok) { setErr(j.error); setBusy(false); return; }
    location.href = j.url;
  }

  if (!o) return <main className="wrap">{err ? <p className="err">{err}</p> : <div className="spinner" />}</main>;

  return (
    <main className="wrap">
      {o.status === "draft" && (
        <>
          <h1>Tekst je spreman</h1>
          <p className="lead">Pročitaj ga. Ako želiš nešto promijeniti, klikni Uredi. Kad si zadovoljan, nastavi na plaćanje i otpjevat ćemo ga.</p>
        </>
      )}
      {o.status === "generating" && (
        <div className="card" style={{ textAlign: "center" }}>
          <h2>Snimamo pjesmu…</h2><div className="spinner" />
          <p className="hint">Izrađujemo dvije verzije. To može potrajati nekoliko minuta, ova stranica će se sama osvježiti.</p>
        </div>
      )}
      {o.status === "done" && (
        <div className="card">
          <h2>Tvoja pjesma je gotova!</h2>
          {o.versions.map((v, i) => (
            <div key={v.file}>
              <strong>Verzija {i + 1}</strong>
              <audio controls src={`/api/audio/${v.file}`} />
              <a style={{ display: "block", marginBottom: 16 }} href={`/api/audio/${v.file}`} download>Preuzmi verziju {i + 1}</a>
            </div>
          ))}
        </div>
      )}
      {o.status === "paid" && (
        <div className="card">
          <p>Plaćanje je primljeno.</p>
          <button className="btn" onClick={generate}>Snimi pjesmu</button>
        </div>
      )}

      <div className="card">
        {edit ? (
          <>
            <label>Naslov</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
            <label>Tekst <span className="hint">(oznake [Strofa], [Refren], [Most] ostavi u zasebnim redcima)</span></label>
            <textarea style={{ minHeight: 420 }} className="lyrics" value={lyrics} onChange={(e) => setLyrics(e.target.value)} />
            <div className="row">
              <button className="btn ghost" onClick={() => { setEdit(false); setTitle(o.title); setLyrics(o.lyrics); }}>Odustani</button>
              <button className="btn" disabled={busy} onClick={save}>Spremi</button>
            </div>
          </>
        ) : (
          <>
            <h2>{o.title}</h2>
            <div className="lyrics">{o.lyrics}</div>
          </>
        )}
      </div>

      {o.status === "draft" && !edit && (
        <div className="row">
          <button className="btn ghost" onClick={() => setEdit(true)}>Uredi tekst</button>
          <button className="btn" disabled={busy} onClick={pay}>Plati i snimi pjesmu</button>
        </div>
      )}
      {err && <p className="err">{err}</p>}
    </main>
  );
}
