import { GENRES } from "@/lib/options";
import { PRICE_CENTS } from "@/lib/stripe";

export default function Home() {
  const price = (PRICE_CENTS / 100).toFixed(2).replace(".", ",");
  return (
    <main className="wrap">
      <h1>Pjesma napisana i otpjevana samo za nekoga posebnog</h1>
      <p className="lead">
        Ispričaj nam priču, odaberi žanr, glas i instrumente. Tekst dobiješ odmah, a gotovu pjesmu u dvije
        verzije za nekoliko minuta.
      </p>
      <p><a className="btn" href="/nova">Započni (oko 5 minuta)</a></p>

      <div className="steps">
        <div className="card"><div className="num">1</div><h3>Ispričaj priču</h3><p>Za koga je pjesma, povod, uspomene, interna šala i poruka.</p></div>
        <div className="card"><div className="num">2</div><h3>Odaberi zvuk</h3><p>Žanr, muški ili ženski vokal, tempo i instrumenti po želji.</p></div>
        <div className="card"><div className="num">3</div><h3>Pregledaj tekst</h3><p>Pročitaj tekst i uredi ga prije nego što ga otpjevamo.</p></div>
        <div className="card"><div className="num">4</div><h3>Preslušaj i preuzmi</h3><p>Dvije verzije pjesme, odaberi omiljenu i preuzmi MP3.</p></div>
      </div>

      <div className="card">
        <h2>Žanrovi</h2>
        <div className="chips">{GENRES.map((g) => <span key={g.id} className="chip">{g.label}</span>)}</div>
      </div>

      <div className="card" style={{ textAlign: "center" }}>
        <div className="hint">Jednokratno plaćanje, bez pretplate</div>
        <div className="price">{price} €</div>
        <p>Tekst je besplatan za pregled. Plaćaš tek kad si zadovoljan tekstom.</p>
        <a className="btn" href="/nova">Napravi pjesmu</a>
      </div>
    </main>
  );
}
