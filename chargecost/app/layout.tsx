import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/public-sans";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/data";
import Logo from "@/components/Logo";

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT; // e.g. ca-pub-1234567890123456

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "EV Charging Cost Calculator by Car & State | ChargeCost", template: "%s | ChargeCost" },
  description: "How much does it cost to charge your electric car at home? Compare charging costs for every EV model in all 50 states using official EPA and EIA data.",
  openGraph: { siteName: SITE_NAME, type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {ADSENSE_CLIENT && <meta name="google-adsense-account" content={ADSENSE_CLIENT} />}
        {ADSENSE_CLIENT && (
          // Plain script tag so the AdSense site verifier finds it in the HTML.
          // eslint-disable-next-line @next/next/no-sync-scripts
          <script async crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} />
        )}
      </head>
      <body>
        <header className="site"><div className="wrap">
          <Link href="/" className="logo"><Logo /><span className="wordmark">Charge<span>Cost</span></span></Link>
          <nav className="top">
            <Link href="/us/models">Cars</Link>
            <Link href="/us/states">States</Link>
            <Link href="/compare">Compare</Link>
            <Link href="/road-trip">Road trips</Link>
            <Link href="/guides">Guides</Link>
            <Link href="/uk">UK</Link>
          </nav>
        </div></header>
        <main><div className="wrap">{children}</div></main>
        <footer className="site"><div className="wrap">
          <p><Link href="/about">About &amp; methodology</Link><Link href="/guides">Guides</Link><Link href="/privacy">Privacy</Link><Link href="/contact">Contact</Link></p>
          <p>Estimates based on U.S. EPA efficiency ratings and U.S. EIA electricity prices. Your actual cost depends on your utility plan, driving and weather.</p>
          <p>ChargeCost is an independent website and is not affiliated with, endorsed by or sponsored by any automaker. Car names and brands belong to their respective owners.</p>
          <p>© {new Date().getFullYear()} ChargeCost</p>
        </div></footer>
      </body>
    </html>
  );
}
