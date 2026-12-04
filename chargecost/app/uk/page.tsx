import Link from "next/link";
import type { Metadata } from "next";
import EuCalculator from "@/components/EuCalculator";
import { EU_MODELS, getCountry, euCosts, money, TXT } from "@/lib/eu";
import { modelName, kwh100km } from "@/lib/data";

const c = getCountry("uk")!;
const t = TXT[c.lang as "en" | "de"];
export const metadata: Metadata = { title: t.indexTitle, description: t.indexLead(c), alternates: { canonical: "/uk" } };

export default function Country() {
  const list = [...EU_MODELS].filter((m) => !m.used).sort((a, b) => a.kwh100mi - b.kwh100mi);
  return (
    <div lang={c.lang}>
      <div className="crumbs"><Link href="/">{t.home}</Link> / {c.name}</div>
      <h1>{t.indexH1}</h1>
      <p className="lead">{t.indexLead(c)}</p>
      <EuCalculator c={c} slugs={list.map((m) => m.slug)} initial="tesla-model-y" />
      <h2>{t.tableH}</h2>
      <table><thead><tr><th>{t.car}</th><th className="num">{t.eff}</th><th className="num">{t.full}</th><th className="num">{t.month}</th></tr></thead><tbody>
        {list.map((m) => { const k = euCosts(c, m); return (
          <tr key={m.slug}><td><Link href={`/uk/${m.slug}`}>{modelName(m)}</Link></td><td className="num">{c.distanceUnit === "km" ? kwh100km(m).toString().replace(".", ",") : m.kwh100mi}</td><td className="num">{money(c, k.full, 2)}</td><td className="num">{money(c, k.month)}</td></tr>); })}
      </tbody></table>
      <p className="note">{t.source}: {c.priceSource}. {c.fuelSource}.</p>
    </div>
  );
}
