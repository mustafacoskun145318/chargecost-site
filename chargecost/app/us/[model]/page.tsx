import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Calculator from "@/components/Calculator";
import BarChart from "@/components/BarChart";
import { MODELS, STATES, getModel, modelName, costs, usd, NATIONAL_AVG_CENTS, pairsFor, EU_MODELS,
  DEFAULT_MILES_PER_YEAR, DEFAULT_GAS_PRICE, DEFAULT_GAS_MPG } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return MODELS.map((m) => ({ model: m.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ model: string }> }): Promise<Metadata> {
  const m = getModel((await params).model); if (!m) return {};
  const c = costs(m, NATIONAL_AVG_CENTS);
  return {
    title: `${modelName(m)} Charging Cost: ${usd(c.fullCharge)} per Full Charge`,
    description: `How much does it cost to charge a ${modelName(m)}? About ${usd(c.perMonth)} a month at home on average. See the cost in all 50 states.`,
    alternates: { canonical: `/us/${m.slug}` },
  };
}

export default async function ModelPage({ params }: { params: Promise<{ model: string }> }) {
  const m = getModel((await params).model); if (!m) notFound();
  const c = costs(m, NATIONAL_AVG_CENTS);
  const sorted = [...STATES].sort((a, b) => a.centsPerKwh - b.centsPerKwh);
  const peers = MODELS.filter((x) => x.slug !== m.slug && x.category === m.category && x.used === m.used).slice(0, 8);
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / <Link href="/us/models">Cars</Link> / {modelName(m)}</div>
      <h1>How much does it cost to charge a {modelName(m)}?{m.used && <span className="badge">No longer sold new</span>}</h1>
      <p className="lead">Charging a {m.used ? `${m.firstYear === m.year ? m.year : `${m.firstYear}–${m.year}`} (used)` : m.year} {modelName(m)} at home costs about <b>{usd(c.fullCharge, 2)}</b> for a full charge and <b>{usd(c.perMonth)}</b> a month on average in the U.S. It uses {m.kwh100mi} kWh per 100 miles{m.trims > 1 ? ` (${m.kwh100miMin}–${m.kwh100miMax} depending on trim)` : ""}.</p>

      <div className="grid g4">
        <div className="stat hi"><div className="k">Per month</div><div className="v">{usd(c.perMonth)}</div></div>
        <div className="stat"><div className="k">Per year</div><div className="v">{usd(c.perYear)}</div></div>
        <div className="stat"><div className="k">Full charge</div><div className="v">{usd(c.fullCharge, 2)}</div></div>
        <div className="stat"><div className="k">Range</div><div className="v">{m.rangeMi} mi</div></div>
      </div>

      <h2>Calculate with your own numbers</h2>
      <Calculator initialModel={m.slug} />

      <h2>Monthly cost by state (15 most expensive)</h2>
      <BarChart title={`${modelName(m)} monthly home charging cost by state`} format={(v) => usd(v)}
        rows={[...STATES].sort((a, b) => b.centsPerKwh - a.centsPerKwh).slice(0, 15).map((s) => ({ label: s.name, value: costs(m, s.centsPerKwh).perMonth, href: `/us/${m.slug}/${s.slug}` }))} />

      <h2>{modelName(m)} charging cost in every state</h2>
      <table><thead><tr><th>State</th><th className="num">¢/kWh</th><th className="num">Full charge</th><th className="num">Per month</th></tr></thead><tbody>
        {sorted.map((s) => { const k = costs(m, s.centsPerKwh); return (
          <tr key={s.slug}><td><Link href={`/us/${m.slug}/${s.slug}`}>{s.name}</Link></td><td className="num">{s.centsPerKwh.toFixed(2)}</td><td className="num">{usd(k.fullCharge, 2)}</td><td className="num">{usd(k.perMonth)}</td></tr>
        ); })}
      </tbody></table>

      {!m.used && (<>
        <h2>Compare the {modelName(m)}</h2>
        <div className="chips">{pairsFor(m, 10).map((q) => { const o = q.a.slug === m.slug ? q.b : q.a; return <Link key={q.slug} href={`/compare/${q.slug}`}>vs {modelName(o)}</Link>; })}</div>
      </>)}
      {EU_MODELS.some((x) => x.slug === m.slug) && (<p style={{ marginTop: 16 }}>Also see: <Link href={`/uk/${m.slug}`}>{modelName(m)} charging cost in the UK</Link></p>)}

      {peers.length > 0 && (<>
        <h2>Compare with similar EVs</h2>
        <div className="chips">{peers.map((p) => <Link key={p.slug} href={`/us/${p.slug}`}>{modelName(p)}</Link>)}</div>
      </>)}
    </>
  );
}
