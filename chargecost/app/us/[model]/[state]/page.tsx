import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Calculator from "@/components/Calculator";
import { MODELS, STATES, getModel, getState, modelName, costs, usd, gasPerYear, PRICE_YEAR, PUBLIC_DC_PRICE,
  DEFAULT_MILES_PER_YEAR, DEFAULT_GAS_PRICE, DEFAULT_GAS_MPG } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() {
  return MODELS.flatMap((m) => STATES.map((s) => ({ model: m.slug, state: s.slug })));
}

type P = { params: Promise<{ model: string; state: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await params; const m = getModel(p.model); const s = getState(p.state); if (!m || !s) return {};
  const c = costs(m, s.centsPerKwh);
  return {
    title: `Cost to Charge a ${modelName(m)} in ${s.name}: ${usd(c.fullCharge, 2)}`,
    description: `Charging a ${modelName(m)} at home in ${s.name} costs about ${usd(c.fullCharge, 2)} for a full charge and ${usd(c.perMonth)} per month at ${s.centsPerKwh}¢/kWh.`,
    alternates: { canonical: `/us/${m.slug}/${s.slug}` },
  };
}

export default async function ModelState({ params }: P) {
  const p = await params; const m = getModel(p.model); const s = getState(p.state); if (!m || !s) notFound();
  const c = costs(m, s.centsPerKwh);
  const pub = costs(m, PUBLIC_DC_PRICE * 100);
  const gas = gasPerYear();
  const save = gas - c.perYear;
  const nearby = [...STATES].filter((x) => x.slug !== s.slug).sort((a, b) => Math.abs(a.centsPerKwh - s.centsPerKwh) - Math.abs(b.centsPerKwh - s.centsPerKwh)).slice(0, 6);
  const others = [...MODELS].filter((x) => x.slug !== m.slug && x.make === m.make).slice(0, 6);
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / <Link href={`/us/${m.slug}`}>{modelName(m)}</Link> / {s.name}</div>
      <h1>Cost to charge a {modelName(m)} in {s.name}</h1>
      <p className="lead">At {s.name}&apos;s average home electricity price of <b>{s.centsPerKwh}¢/kWh</b>, a full charge of the {m.used ? "" : `${m.year} `}{modelName(m)} costs about <b>{usd(c.fullCharge, 2)}</b>. Driving {DEFAULT_MILES_PER_YEAR.toLocaleString()} miles a year, that&apos;s roughly <b>{usd(c.perMonth)} a month</b>.</p>

      <div className="grid g4">
        <div className="stat hi"><div className="k">Per month</div><div className="v">{usd(c.perMonth)}</div></div>
        <div className="stat"><div className="k">Per year</div><div className="v">{usd(c.perYear)}</div></div>
        <div className="stat"><div className="k">Full charge</div><div className="v">{usd(c.fullCharge, 2)}</div></div>
        <div className="stat"><div className="k">Per 100 miles</div><div className="v">{usd(c.per100, 2)}</div></div>
      </div>

      <h2>Home charging vs public fast charging vs gas</h2>
      <table><thead><tr><th>Option</th><th className="num">Per 100 miles</th><th className="num">Per year</th></tr></thead><tbody>
        <tr><td>Home charging in {s.name}</td><td className="num">{usd(c.per100, 2)}</td><td className="num">{usd(c.perYear)}</td></tr>
        <tr><td>Public fast charging (~{Math.round(PUBLIC_DC_PRICE * 100)}¢/kWh)</td><td className="num">{usd(pub.per100, 2)}</td><td className="num">{usd(pub.perYear)}</td></tr>
        <tr><td>Gas car ({DEFAULT_GAS_MPG} MPG at ${DEFAULT_GAS_PRICE.toFixed(2)}/gal)</td><td className="num">{usd(gas / DEFAULT_MILES_PER_YEAR * 100, 2)}</td><td className="num">{usd(gas)}</td></tr>
      </tbody></table>
      <p className="note">Charging at home instead of buying gas would {save >= 0 ? "save" : "cost"} you about {usd(Math.abs(save))} a year. Gas price is the AAA national average (Nov 2026); change it in the calculator below.</p>

      <h2>Try your own numbers</h2>
      <Calculator initialModel={m.slug} initialState={s.slug} />

      <h2>Frequently asked questions</h2>
      <h3>How much does it cost to fully charge a {modelName(m)} in {s.name}?</h3>
      <p>About {usd(c.fullCharge, 2)} at home, enough for up to {m.rangeMi} miles. That assumes the {PRICE_YEAR} average residential rate of {s.centsPerKwh}¢/kWh; time-of-use or EV plans from your utility can be cheaper overnight.</p>
      <h3>Is it cheaper to charge a {modelName(m)} than to buy gas in {s.name}?</h3>
      <p>{save >= 0 ? `Yes. Home charging costs about ${usd(c.perYear)} a year versus about ${usd(gas)} for a ${DEFAULT_GAS_MPG} MPG gas car.` : `Not at average prices. Home charging costs about ${usd(c.perYear)} a year versus about ${usd(gas)} for a ${DEFAULT_GAS_MPG} MPG gas car. A cheaper overnight rate can change that.`}</p>

      <div className="grid g2">
        <div><h2>{modelName(m)} in states with similar prices</h2>
          <div className="chips">{nearby.map((x) => <Link key={x.slug} href={`/us/${m.slug}/${x.slug}`}>{x.name}</Link>)}</div></div>
        {others.length > 0 && <div><h2>Other {m.make} EVs in {s.name}</h2>
          <div className="chips">{others.map((x) => <Link key={x.slug} href={`/us/${x.slug}/${s.slug}`}>{modelName(x)}</Link>)}</div></div>}
      </div>
    </>
  );
}
