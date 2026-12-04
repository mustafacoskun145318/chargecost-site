import Link from "next/link";
import type { Metadata } from "next";
import { MODELS, CURRENT, USED, modelName, costs, usd, NATIONAL_AVG_CENTS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Charging Cost for Every Electric Car (2026 List)",
  description: `Home charging cost per month for ${MODELS.length} electric cars sold in the U.S., from Tesla to Rivian, based on EPA efficiency data.`,
  alternates: { canonical: "/us/models" },
};

export default function Models() {
  const brands = Array.from(new Set(CURRENT.map((m) => m.make)));
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / All cars</div>
      <h1>Charging cost for every electric car</h1>
      <p className="lead">{MODELS.length} EVs on sale in the U.S. Monthly cost uses the U.S. average home electricity rate ({NATIONAL_AVG_CENTS}¢/kWh) and 12,000 miles a year.</p>
      {brands.map((b) => (
        <section key={b}>
          <h2>{b}</h2>
          <table><thead><tr><th>Model</th><th className="num">kWh/100 mi</th><th className="num">Range</th><th className="num">Per month</th></tr></thead><tbody>
            {CURRENT.filter((m) => m.make === b).map((m) => (
              <tr key={m.slug}><td><Link href={`/us/${m.slug}`}>{modelName(m)}</Link></td><td className="num">{m.kwh100mi}</td><td className="num">{m.rangeMi} mi</td><td className="num">{usd(costs(m, NATIONAL_AVG_CENTS).perMonth)}</td></tr>
            ))}
          </tbody></table>
        </section>
      ))}
      <h2>Older &amp; used EVs</h2>
      <p className="note">Models no longer sold new, using their last EPA rating.</p>
      <table><thead><tr><th>Model</th><th className="num">Years</th><th className="num">kWh/100 mi</th><th className="num">Per month</th></tr></thead><tbody>
        {USED.map((m) => (
          <tr key={m.slug}><td><Link href={`/us/${m.slug}`}>{modelName(m)}</Link></td><td className="num">{m.firstYear === m.year ? m.year : `${m.firstYear}–${m.year}`}</td><td className="num">{m.kwh100mi}</td><td className="num">{usd(costs(m, NATIONAL_AVG_CENTS).perMonth)}</td></tr>
        ))}
      </tbody></table>
    </>
  );
}
