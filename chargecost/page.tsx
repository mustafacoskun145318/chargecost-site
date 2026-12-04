import Link from "next/link";
import type { Metadata } from "next";
import { STATES, PRICE_YEAR } from "@/lib/data";
import BarChart from "@/components/BarChart";

export const metadata: Metadata = {
  title: "EV Charging Cost by State (Electricity Prices for All 50 States)",
  description: "Average residential electricity price in every U.S. state and what it means for charging an electric car at home.",
  alternates: { canonical: "/us/states" },
};

export default function States() {
  const sorted = [...STATES].sort((a, b) => a.centsPerKwh - b.centsPerKwh);
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / States</div>
      <h1>EV charging cost by state</h1>
      <p className="lead">Average residential electricity price in each state (January–September {PRICE_YEAR}, U.S. EIA), from cheapest to most expensive.</p>
      <BarChart title="Average residential electricity price by state (cents per kWh)" format={(v) => `${v.toFixed(1)}¢`}
        rows={[...STATES].sort((a, b) => b.centsPerKwh - a.centsPerKwh).map((s) => ({ label: s.name, value: s.centsPerKwh, href: `/us/states/${s.slug}` }))} />
      <table><thead><tr><th>#</th><th>State</th><th className="num">¢ per kWh</th><th className="num">Per 100 miles*</th></tr></thead><tbody>
        {sorted.map((s, i) => (
          <tr key={s.slug}><td>{i + 1}</td><td><Link href={`/us/states/${s.slug}`}>{s.name}</Link></td><td className="num">{s.centsPerKwh.toFixed(2)}</td><td className="num">${(0.32 * s.centsPerKwh).toFixed(2)}</td></tr>
        ))}
      </tbody></table>
      <p className="note">*For a typical EV using 32 kWh per 100 miles.</p>
    </>
  );
}
