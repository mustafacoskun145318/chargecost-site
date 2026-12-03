import Link from "next/link";
import type { Metadata } from "next";
import { PAIRS, POPULAR, getModel, modelName, pairsFor } from "@/lib/data";

export const metadata: Metadata = {
  title: "Compare EV Charging Costs: Car vs Car",
  description: `Side-by-side charging cost comparisons for ${PAIRS.length.toLocaleString()} pairs of electric cars sold in the U.S.`,
  alternates: { canonical: "/compare" },
};

export default function Compare() {
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / Compare</div>
      <h1>Compare EV charging costs</h1>
      <p className="lead">Which electric car is cheaper to charge? Pick a popular matchup below. Every pair of current EVs in the same class has its own page.</p>
      {POPULAR.map((s) => { const m = getModel(s)!; return (
        <section key={s}>
          <h2>{modelName(m)} vs…</h2>
          <div className="chips">{pairsFor(m, 8).map((p) => { const o = p.a.slug === s ? p.b : p.a; return <Link key={p.slug} href={`/compare/${p.slug}`}>{modelName(o)}</Link>; })}</div>
        </section>
      ); })}
    </>
  );
}
