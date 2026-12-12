import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "ReiNet",
  description: "Tu representante sabe qué quieres ahora y solo deja pasar lo que encaja.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f1f3ee" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable}`}>
      <body>
        <header className="bar">
          <Link href="/" className="brand">
            ReiNet
          </Link>
          <nav>
            <Link href="/sala">La sala</Link>
            <Link href="/buscar">Buscar</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
