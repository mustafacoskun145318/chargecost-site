import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { STATES, MODELS, getState, modelName, costs, usd, NATIONAL_AVG_CENTS, PRICE_YEAR } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return STATES.map((s) => ({ state: s.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ state: string }> }): Promise<Metadata> {
  const s = getState((await params).state); if (!s) return {};
  return {
    title: `Cost to Charge an Electric Car in ${s.name}`,
    description: `Electricity in ${s.name} averages ${s.centsPerKwh}¢/kWh. See the monthly home charging cost for every EV model in ${s.name}.`,
    alternates: { canonical: `/us/states/${s.slug}` },
  };
}

export default async function StatePage({ params }: { params: Promise<{ state: string }> }) {
  const s = getState((await params).state); if (!s) notFound();
  const rank = [...STATES].sort((a, b) => a.centsPerKwh - b.centsPerKwh).findIndex((x) => x.slug === s.slug) + 1;
  const diff = ((s.centsPerKwh - NATIONAL_AVG_CENTS) / NATIONAL_AVG_CENTS) * 100;
  const list = [...MODELS].sort((a, b) => a.kwh100mi - b.kwh100mi);
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / <Link href="/us/states">States</Link> / {s.name}</div>
      <h1>Cost to charge an electric car in {s.name}</h1>
      <p className="lead">Home electricity in {s.name} averages <b>{s.centsPerKwh}¢ per kWh</b> (Jan–Sep {PRICE_YEAR}), which is {Math.abs(diff).toFixed(0)}% {diff >= 0 ? "above" : "below"} the U.S. average. {s.name} ranks #{rank} of 51 for cheapest EV charging.</p>
      <table><thead><tr><th>Car</th><th className="num">Full charge</th><th className="num">Per month</th><th className="num">Per year</th></tr></thead><tbody>
        {list.map((m) => { const c = costs(m, s.centsPerKwh); return (
          <tr key={m.slug}><td><Link href={`/us/${m.slug}/${s.slug}`}>{modelName(m)}</Link></td><td className="num">{usd(c.fullCharge, 2)}</td><td className="num">{usd(c.perMonth)}</td><td className="num">{usd(c.perYear)}</td></tr>
        ); })}
      </tbody></table>
      <p className="note">Based on 12,000 miles a year and EPA efficiency ratings, charging at home.</p>
    </>
  );
}
