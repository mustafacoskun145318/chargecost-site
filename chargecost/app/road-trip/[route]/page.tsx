import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import TripCalculator from "@/components/TripCalculator";
import { TRIPS, getTrip, CURRENT, POPULAR, getModel, modelName, usd, NATIONAL_AVG_CENTS, PUBLIC_DC_PRICE, DEFAULT_GAS_PRICE, DEFAULT_GAS_MPG } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return TRIPS.map((t) => ({ route: t.slug })); }
type P = { params: Promise<{ route: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = getTrip((await params).route); if (!t) return {};
  return {
    title: `${t.from.name} to ${t.to.name} in an Electric Car: Charging Cost`,
    description: `How much does it cost to drive an EV from ${t.from.name} to ${t.to.name} (about ${t.miles} miles)? Compare fast-charging cost for popular EVs with a gas car.`,
    alternates: { canonical: `/road-trip/${t.slug}` },
  };
}

export default async function TripPage({ params }: P) {
  const t = getTrip((await params).route); if (!t) notFound();
  const pub = PUBLIC_DC_PRICE, gas = (t.miles / DEFAULT_GAS_MPG) * DEFAULT_GAS_PRICE;
  const cars = POPULAR.map((s) => getModel(s)!);
  const related = TRIPS.filter((x) => x.slug !== t.slug && (x.from.slug === t.from.slug || x.to.slug === t.to.slug || x.from.slug === t.to.slug || x.to.slug === t.from.slug)).slice(0, 8);
  return (
    <>
      <div className="crumbs"><Link href="/">Home</Link> / <Link href="/road-trip">Road trips</Link> / {t.from.name} to {t.to.name}</div>
      <h1>{t.from.name} to {t.to.name} in an electric car: what it costs</h1>
      <p className="lead">The drive from {t.from.name}, {t.from.state} to {t.to.name}, {t.to.state} is roughly <b>{t.miles.toLocaleString()} miles</b>. Using public fast chargers at about {Math.round(pub * 100)}¢/kWh, most EVs spend between {usd(Math.min(...cars.map((m) => m.kwh100mi)) / 100 * t.miles * pub)} and {usd(Math.max(...cars.map((m) => m.kwh100mi)) / 100 * t.miles * pub)} on charging. The same trip in a {DEFAULT_GAS_MPG} MPG gas car costs about {usd(gas)}.</p>
      <table><thead><tr><th>Car</th><th className="num">Fast charging</th><th className="num">At home rate</th><th className="num">Energy</th></tr></thead><tbody>
        {cars.map((m) => { const kwh = (m.kwh100mi / 100) * t.miles; return (
          <tr key={m.slug}><td><Link href={`/us/${m.slug}`}>{modelName(m)}</Link></td><td className="num">{usd(kwh * pub)}</td><td className="num">{usd(kwh * NATIONAL_AVG_CENTS / 100)}</td><td className="num">{Math.round(kwh)} kWh</td></tr>); })}
        <tr><td>Gas car ({DEFAULT_GAS_MPG} MPG)</td><td className="num">{usd(gas)}</td><td className="num">–</td><td className="num">{(t.miles / DEFAULT_GAS_MPG).toFixed(0)} gal</td></tr>
      </tbody></table>
      <p className="note">Distance is an estimate. Fast-charging prices vary by network and time; start the trip fully charged from home to save money.</p>
      <h2>Calculate for your car</h2>
      <TripCalculator miles={t.miles} homeCents={NATIONAL_AVG_CENTS} publicCents={Math.round(pub * 100)} gasPrice={DEFAULT_GAS_PRICE} mpg={DEFAULT_GAS_MPG} />
      {related.length > 0 && (<><h2>Related routes</h2>
        <div className="chips">{related.map((x) => <Link key={x.slug} href={`/road-trip/${x.slug}`}>{x.from.name} to {x.to.name}</Link>)}</div></>)}
    </>
  );
}
