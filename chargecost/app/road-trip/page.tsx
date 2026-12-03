import Link from "next/link";
import type { Metadata } from "next";
import TripCalculator from "@/components/TripCalculator";
import { TRIPS, CURRENT, NATIONAL_AVG_CENTS, PUBLIC_DC_PRICE, DEFAULT_GAS_PRICE, DEFAULT_GAS_MPG } from "@/lib/data";

export const metadata: Metadata = {
  title: "EV Road Trip Cost Calculator",
  description: "How much does a road trip in an electric car cost? Estimate charging cost for any distance or pick a popular U.S. route.",
  alternates: { canonical: "/road-trip" },
};

export default function RoadTrips() {
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / Road trips</div>
      <h1>EV road trip cost calculator</h1>
      <p className="lead">Enter your trip distance to see what it costs on fast chargers, at home electricity prices, and in a gas car.</p>
      <TripCalculator miles={500} homeCents={NATIONAL_AVG_CENTS} publicCents={Math.round(PUBLIC_DC_PRICE * 100)} gasPrice={DEFAULT_GAS_PRICE} mpg={DEFAULT_GAS_MPG} />
      <h2>Popular road trips</h2>
      <table><thead><tr><th>Route</th><th className="num">Approx. miles</th></tr></thead><tbody>
        {[...TRIPS].sort((a, b) => a.miles - b.miles).map((t) => (
          <tr key={t.slug}><td><Link href={`/road-trip/${t.slug}`}>{t.from.name} to {t.to.name}</Link></td><td className="num">{t.miles.toLocaleString()}</td></tr>
        ))}
      </tbody></table>
      <p className="note">Distances are estimates. Enter your route&apos;s exact mileage in the calculator for a precise number.</p>
    </>
  );
}
