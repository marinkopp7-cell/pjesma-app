import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Pjesma po mjeri – personalizirana pjesma u par minuta",
  description: "Ispričaj priču, odaberi žanr i instrumente, a mi napišemo i otpjevamo pjesmu samo za tvoju osobu.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hr">
      <body>
        <header className="top">
          <a href="/" className="logo">Pjesma<span>.</span>po mjeri</a>
          <a href="/nova" className="btn" style={{ padding: "10px 18px", fontSize: 15 }}>Napravi pjesmu</a>
        </header>
        {children}
        <footer>© {new Date().getFullYear()} Pjesma po mjeri</footer>
      </body>
    </html>
  );
}
