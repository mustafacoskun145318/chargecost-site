import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PAIRS, getPair, modelName, costs, usd, NATIONAL_AVG_CENTS, STATES, pairsFor, DEFAULT_MILES_PER_YEAR } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return PAIRS.map((p) => ({ pair: p.slug })); }
type P = { params: Promise<{ pair: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = getPair((await params).pair); if (!p) return {};
  return {
    title: `${modelName(p.a)} vs ${modelName(p.b)}: Charging Cost Compared`,
    description: `Which is cheaper to charge, the ${modelName(p.a)} or the ${modelName(p.b)}? Compare cost per month, full charge and range in every U.S. state.`,
    alternates: { canonical: `/compare/${p.slug}` },
  };
}

export default async function PairPage({ params }: P) {
  const p = getPair((await params).pair); if (!p) notFound();
  const { a, b } = p;
  const ca = costs(a, NATIONAL_AVG_CENTS), cb = costs(b, NATIONAL_AVG_CENTS);
  const cheaper = ca.perYear <= cb.perYear ? a : b, other = cheaper === a ? b : a;
  const diff = Math.abs(ca.perYear - cb.perYear);
  const rows: [string, string, string][] = [
    ["Model year", String(a.year), String(b.year)],
    ["Efficiency (kWh/100 mi)", String(a.kwh100mi), String(b.kwh100mi)],
    ["EPA range", `${a.rangeMi} mi`, `${b.rangeMi} mi`],
    ["Full charge (avg. U.S. rate)", usd(ca.fullCharge, 2), usd(cb.fullCharge, 2)],
    ["Per month", usd(ca.perMonth), usd(cb.perMonth)],
    ["Per year", usd(ca.perYear), usd(cb.perYear)],
    ["Cost per mile", `${(ca.perMile * 100).toFixed(1)}¢`, `${(cb.perMile * 100).toFixed(1)}¢`],
  ];
  const states = [...STATES].sort((x, y) => y.centsPerKwh - x.centsPerKwh).slice(0, 10);
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / <Link href="/compare">Compare</Link> / {modelName(a)} vs {modelName(b)}</div>
      <h1>{modelName(a)} vs {modelName(b)}: which is cheaper to charge?</h1>
      <p className="lead">{diff < 12 ? `They cost almost the same to charge: the difference is about ${usd(diff)} a year.` : <>The <b>{modelName(cheaper)}</b> is cheaper to charge, saving about <b>{usd(diff)} a year</b> versus the {modelName(other)} at the average U.S. home electricity rate and {DEFAULT_MILES_PER_YEAR.toLocaleString()} miles a year.</>}</p>
      <table><thead><tr><th></th><th className="num">{modelName(a)}</th><th className="num">{modelName(b)}</th></tr></thead><tbody>
        {rows.map(([k, x, y]) => <tr key={k}><td>{k}</td><td className="num">{x}</td><td className="num">{y}</td></tr>)}
      </tbody></table>
      <h2>Yearly cost in the most expensive states</h2>
      <p className="note">The gap grows where electricity costs more.</p>
      <table><thead><tr><th>State</th><th className="num">{a.model}</th><th className="num">{b.model}</th><th className="num">Difference</th></tr></thead><tbody>
        {states.map((s) => { const x = costs(a, s.centsPerKwh).perYear, y = costs(b, s.centsPerKwh).perYear; return (
          <tr key={s.slug}><td>{s.name}</td><td className="num">{usd(x)}</td><td className="num">{usd(y)}</td><td className="num">{usd(Math.abs(x - y))}</td></tr>); })}
      </tbody></table>
      <div className="vs" style={{ marginTop: 24 }}>
        {[a, b].map((m) => (
          <div className="card" key={m.slug}><h3>{modelName(m)}</h3>
            <p><Link href={`/us/${m.slug}`}>Charging cost in every state →</Link></p>
            <div className="chips">{pairsFor(m, 4).filter((q) => q.slug !== p.slug).map((q) => { const o = q.a.slug === m.slug ? q.b : q.a; return <Link key={q.slug} href={`/compare/${q.slug}`}>vs {modelName(o)}</Link>; })}</div>
          </div>
        ))}
      </div>
    </>
  );
}
