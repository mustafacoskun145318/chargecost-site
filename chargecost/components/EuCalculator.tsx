"use client";
import { useState } from "react";
import modelsJson from "@/data/ev-models.json";
import type { EvModel, EuCountry } from "@/lib/data";
const ALL = modelsJson as EvModel[];

const T = {
  en: { car: "Your electric car", price: "Electricity price (p per kWh)", dist: "Miles per year", month: "Per month", year: "Per year", full: "Full charge", per100: "Per 100 miles", fuel: "Petrol price (£ per litre)", econ: "Petrol car mpg", save: "You save per year", extra: "Extra cost per year", cmp: "Compared with a petrol car" },
  de: { car: "Ihr Elektroauto", price: "Strompreis (Cent pro kWh)", dist: "Kilometer pro Jahr", month: "Pro Monat", year: "Pro Jahr", full: "Volle Ladung", per100: "Pro 100 km", fuel: "Benzinpreis (€ pro Liter)", econ: "Verbrauch Benziner (l/100 km)", save: "Ersparnis pro Jahr", extra: "Mehrkosten pro Jahr", cmp: "Im Vergleich zum Benziner" },
};

const num = (v: string) => parseFloat(v.replace(",", "."));

export default function EuCalculator({ c, slugs, initial }: { c: EuCountry; slugs: string[]; initial?: string }) {
  const models = slugs.map((s) => ALL.find((m) => m.slug === s)!);
  const t = T[c.lang as "en" | "de"];
  const money = (n: number, d = 0) => n.toLocaleString(c.locale, { style: "currency", currency: c.currency, minimumFractionDigits: d, maximumFractionDigits: d });
  const [slug, setSlug] = useState(initial ?? models[0].slug);
  const [price, setPrice] = useState((Math.round(c.pricePerKwh * 10000) / 100).toLocaleString(c.locale));
  const [dist, setDist] = useState(String(c.defaultDistance));
  const [fuel, setFuel] = useState(c.fuelPrice.toLocaleString(c.locale));
  const [econ, setEcon] = useState(String(c.defaultEconomy));
  const m = models.find((x) => x.slug === slug)!;
  const km = c.distanceUnit === "km";
  const kwhPerUnit = km ? m.kwh100mi / 100 / 1.609344 : m.kwh100mi / 100;
  const p = (num(price) || 0) / 100, d = num(dist) || 0;
  const year = kwhPerUnit * d * p;
  const fullKwh = (m.rangeMi * m.kwh100mi) / 100;
  const e = num(econ) || 1, f = num(fuel) || 0;
  const fuelYear = km ? (d / 100) * e * f : (d / e) * 4.54609 * f;
  const sv = fuelYear - year;
  return (
    <div className="card">
      <div className="grid g3">
        <div><label htmlFor="ec">{t.car}</label><select id="ec" value={slug} onChange={(ev) => setSlug(ev.target.value)}>
          {models.map((x) => <option key={x.slug} value={x.slug}>{x.make} {x.model}</option>)}</select></div>
        <div><label htmlFor="ep">{t.price}</label><input id="ep" inputMode="decimal" value={price} onChange={(ev) => setPrice(ev.target.value)} /></div>
        <div><label htmlFor="ed">{t.dist}</label><input id="ed" inputMode="numeric" value={dist} onChange={(ev) => setDist(ev.target.value)} /></div>
      </div>
      <div className="grid g4" style={{ marginTop: 16 }}>
        <div className="stat hi"><div className="k">{t.month}</div><div className="v">{money(year / 12)}</div></div>
        <div className="stat"><div className="k">{t.year}</div><div className="v">{money(year)}</div></div>
        <div className="stat"><div className="k">{t.full}</div><div className="v">{money(fullKwh * p, 2)}</div></div>
        <div className="stat"><div className="k">{t.per100}</div><div className="v">{money(kwhPerUnit * 100 * p, 2)}</div></div>
      </div>
      <h3>{t.cmp}</h3>
      <div className="grid g3">
        <div><label htmlFor="ef">{t.fuel}</label><input id="ef" inputMode="decimal" value={fuel} onChange={(ev) => setFuel(ev.target.value)} /></div>
        <div><label htmlFor="ee">{t.econ}</label><input id="ee" inputMode="decimal" value={econ} onChange={(ev) => setEcon(ev.target.value)} /></div>
        <div className="stat hi"><div className="k">{sv >= 0 ? t.save : t.extra}</div><div className="v">{money(Math.abs(sv))}</div></div>
      </div>
    </div>
  );
}
