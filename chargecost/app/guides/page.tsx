import Link from "next/link";
import type { Metadata } from "next";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = { title: "EV Charging Guides", description: "Plain-English guides to the cost of charging an electric car.", alternates: { canonical: "/guides" } };

export default function Guides() {
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / Guides</div>
      <h1>EV charging guides</h1>
      <p className="lead">In-depth, data-backed answers to the most common questions about what it costs to charge an electric car, updated with 2026 prices.</p>
      <div className="grid g2">
        {GUIDES.map((g) => <Link key={g.slug} href={`/guides/${g.slug}`} className="card" style={{ color: "inherit" }}><h3 style={{ marginTop: 0 }}>{g.title}</h3><p className="note" style={{ margin: 0 }}>{g.description}</p></Link>)}
      </div>
    </>
  );
}
