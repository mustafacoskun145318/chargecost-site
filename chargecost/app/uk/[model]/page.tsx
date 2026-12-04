import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import EuCalculator from "@/components/EuCalculator";
import { EU_MODELS, getCountry, euCosts, money, TXT } from "@/lib/eu";
import { modelName } from "@/lib/data";

const c = getCountry("uk")!;
const t = TXT[c.lang as "en" | "de"];
export const dynamicParams = false;
export function generateStaticParams() { return EU_MODELS.map((m) => ({ model: m.slug })); }
type P = { params: Promise<{ model: string }> };
const find = (s: string) => EU_MODELS.find((m) => m.slug === s);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const m = find((await params).model); if (!m) return {};
  const k = euCosts(c, m);
  return { title: t.modelTitle(m, c, money(c, k.full, 2)), description: t.modelLead(m, c, money(c, k.full, 2), money(c, k.month)), alternates: { canonical: `/uk/${m.slug}` } };
}

export default async function EuModel({ params }: P) {
  const m = find((await params).model); if (!m) notFound();
  const k = euCosts(c, m), save = k.fuelYear - k.year;
  const others = EU_MODELS.filter((x) => x.slug !== m.slug && !x.used && x.category === m.category).slice(0, 10);
  return (
    <div lang={c.lang}>
      <div className="crumbs"><Link href="/">{t.home}</Link> / <Link href="/uk">{c.name}</Link> / {modelName(m)}</div>
      <h1>{t.modelH1(m)}</h1>
      <p className="lead">{t.modelLead(m, c, money(c, k.full, 2), money(c, k.month))} {t.vsPetrol(money(c, Math.abs(save)), save >= 0)}</p>
      <div className="grid g4">
        <div className="stat hi"><div className="k">{t.month}</div><div className="v">{money(c, k.month)}</div></div>
        <div className="stat"><div className="k">{t.full}</div><div className="v">{money(c, k.full, 2)}</div></div>
        <div className="stat"><div className="k">{c.distanceUnit === "km" ? "Pro 100 km" : "Per 100 miles"}</div><div className="v">{money(c, k.per100, 2)}</div></div>
        <div className="stat"><div className="k">{c.distanceUnit === "km" ? "Reichweite" : "Range"}</div><div className="v">{c.distanceUnit === "km" ? `${Math.round(m.rangeMi * 1.609344)} km` : `${m.rangeMi} mi`}</div></div>
      </div>
      <p className="note">{t.effNote(m)}</p>
      <h2>{t.calc}</h2>
      <EuCalculator c={c} slugs={EU_MODELS.map((x) => x.slug)} initial={m.slug} />
      <h2>{t.other}</h2>
      <div className="chips">{others.map((x) => <Link key={x.slug} href={`/uk/${x.slug}`}>{modelName(x)}</Link>)}</div>
      <p className="note" style={{ marginTop: 20 }}>{t.source}: {c.priceSource}. {c.fuelSource}.</p>
    </div>
  );
}
