import Link from "next/link";
import Calculator from "@/components/Calculator";
import { GUIDES } from "@/lib/guides";
import { MODELS, CURRENT, STATES, POPULAR, TRIPS, pairsFor, getModel, modelName, costs, usd, NATIONAL_AVG_CENTS, PRICE_YEAR,
  DEFAULT_MILES_PER_YEAR, DEFAULT_GAS_PRICE, DEFAULT_GAS_MPG } from "@/lib/data";

export default function Home() {
  const cheapest = [...STATES].sort((a, b) => a.centsPerKwh - b.centsPerKwh).slice(0, 5);
  const priciest = [...STATES].sort((a, b) => b.centsPerKwh - a.centsPerKwh).slice(0, 5);
  const efficient = [...CURRENT].sort((a, b) => a.kwh100mi - b.kwh100mi).slice(0, 8);
  return (
    <>
      <h1>What does your electric car really cost to charge?</h1>
      <p className="lead">Pick your car and your state. We use official EPA efficiency ratings and your state&apos;s average home electricity price to show the monthly cost, and what you&apos;d spend on gas instead.</p>
      <Calculator />

      <div className="quick" style={{ marginTop: 28 }}>
        <Link href="/us/models"><b>{MODELS.length} electric cars</b><span>Charging cost for every model</span></Link>
        <Link href="/us/states"><b>All 50 states</b><span>Cheapest and priciest places to charge</span></Link>
        <Link href="/compare"><b>Car vs car</b><span>Which EV is cheaper to run</span></Link>
        <Link href="/road-trip"><b>Road trips</b><span>Charging cost for any distance</span></Link>
      </div>

      <h2>Popular EVs</h2>
      <div className="chips">
        {POPULAR.map((s) => { const m = getModel(s)!; return <Link key={s} href={`/us/${s}`}>{modelName(m)}</Link>; })}
        <Link href="/us/models">All {MODELS.length} models →</Link>
      </div>

      <div className="grid g2" style={{ marginTop: 8 }}>
        <div>
          <h2>Cheapest states to charge</h2>
          <table><thead><tr><th>State</th><th className="num">¢/kWh</th></tr></thead><tbody>
            {cheapest.map((s) => <tr key={s.slug}><td><Link href={`/us/states/${s.slug}`}>{s.name}</Link></td><td className="num">{s.centsPerKwh.toFixed(2)}</td></tr>)}
          </tbody></table>
        </div>
        <div>
          <h2>Most expensive states</h2>
          <table><thead><tr><th>State</th><th className="num">¢/kWh</th></tr></thead><tbody>
            {priciest.map((s) => <tr key={s.slug}><td><Link href={`/us/states/${s.slug}`}>{s.name}</Link></td><td className="num">{s.centsPerKwh.toFixed(2)}</td></tr>)}
          </tbody></table>
        </div>
      </div>

      <h2>Most efficient EVs (cheapest to run)</h2>
      <table><thead><tr><th>Car</th><th className="num">kWh/100 mi</th><th className="num">Per month*</th></tr></thead><tbody>
        {efficient.map((m) => <tr key={m.slug}><td><Link href={`/us/${m.slug}`}>{modelName(m)}</Link></td><td className="num">{m.kwh100mi}</td><td className="num">{usd(costs(m, NATIONAL_AVG_CENTS).perMonth)}</td></tr>)}
      </tbody></table>
      <p className="note">*At the U.S. average residential rate ({NATIONAL_AVG_CENTS}¢/kWh, Jan–Sep {PRICE_YEAR}) and {DEFAULT_MILES_PER_YEAR.toLocaleString()} miles a year.</p>

      <h2>Popular comparisons</h2>
      <div className="chips">
        {["tesla-model-y", "tesla-model-3", "chevrolet-equinox-ev"].flatMap((s) => pairsFor(getModel(s)!, 3)).map((p) => <Link key={p.slug} href={`/compare/${p.slug}`}>{p.a.model} vs {p.b.model}</Link>)}
        <Link href="/compare">More comparisons →</Link>
      </div>

      <h2>EV road trip costs</h2>
      <div className="chips">
        {TRIPS.slice(0, 8).map((t) => <Link key={t.slug} href={`/road-trip/${t.slug}`}>{t.from.name} → {t.to.name}</Link>)}
        <Link href="/road-trip">Road trip calculator →</Link>
      </div>

      <h2>Guides</h2>
      <div className="chips">{GUIDES.map((g) => <Link key={g.slug} href={`/guides/${g.slug}`}>{g.title}</Link>)}</div>

      <h2>Outside the U.S.?</h2>
      <div className="chips"><Link href="/uk">🇬🇧 United Kingdom</Link></div>

      <h2>How the numbers are calculated</h2>
      <div className="prose">
        <p>Each car&apos;s energy use comes from its official EPA rating in kilowatt-hours per 100 miles, which already includes charging losses. We multiply that by the average residential electricity price in your state from the U.S. Energy Information Administration. Read the full <Link href="/about">methodology</Link>.</p>
      </div>
    </>
  );
}
