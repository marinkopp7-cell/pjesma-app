# Pjesma po mjeri (prototip)

Web aplikacija koja na temelju upitnika napiše tekst pjesme na hrvatskom (Claude), a zatim je otpjeva u odabranom žanru s odabranim glasom i instrumentima (Google Lyria 3.5). Naplata ide preko Stripea.

## Tijek
1. `/nova`: upitnik u 5 koraka (za koga, priča, žanr/glas/raspoloženje/tempo, instrumenti, e-mail).
2. Claude napiše tekst; kupac ga čita i po želji uređuje (`/narudzba/<id>`).
3. Plaćanje (Stripe Checkout, EUR).
4. Nakon potvrde uplate generiraju se dvije verzije pjesme za preslušavanje i preuzimanje.

## Pokretanje
```
npm install
cp .env.example .env.local   # upiši ključeve
npm run dev                  # http://localhost:3000
```
Bez ključeva aplikacija radi u demo načinu: probni tekst, bez naplate, probni zvuk.

## Ključevi
- `ANTHROPIC_API_KEY`: platform.claude.com (tekst pjesme)
- `GEMINI_API_KEY`: aistudio.google.com (izvođenje pjesme, Lyria 3.5; za komercijalnu upotrebu treba plaćeni sloj)
- `STRIPE_SECRET_KEY`: dashboard.stripe.com (prvo testni ključ `sk_test_...`)

## Za produkciju još treba
- baza umjesto JSON datoteka u `data/`, i pohrana zvuka (npr. S3/R2)
- slanje gotove pjesme e-mailom
- Stripe webhook za potvrdu uplate
- uvjeti korištenja, politika privatnosti, impressum (obrt/tvrtka, fiskalizacija računa u HR)

## Demo bez instalacije
`demo/index.html` je samostalna probna stranica (upitnik, tekst, probna instrumentalna skica u pregledniku).
