"use client";
import { useState } from "react";
import modelsJson from "@/data/ev-models.json";
import type { EvModel } from "@/lib/data";
const models = (modelsJson as EvModel[]).filter((m) => !m.used);
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function TripCalculator({ miles: m0, homeCents, publicCents, gasPrice, mpg: mpg0 }:
  { miles: number; homeCents: number; publicCents: number; gasPrice: number; mpg: number }) {
  const [slug, setSlug] = useState("tesla-model-y");
  const [miles, setMiles] = useState(String(m0));
  const [pub, setPub] = useState(String(publicCents));
  const [gas, setGas] = useState(String(gasPrice));
  const [mpg, setMpg] = useState(String(mpg0));
  const m = models.find((x) => x.slug === slug)!;
  const mi = parseFloat(miles) || 0, kwh = (m.kwh100mi / 100) * mi;
  const stops = Math.max(0, Math.ceil(mi / (m.rangeMi * 0.7)) - 1);
  return (
    <div className="card">
      <div className="grid g3">
        <div><label htmlFor="tc">Car</label><select id="tc" value={slug} onChange={(e) => setSlug(e.target.value)}>
          {models.map((x) => <option key={x.slug} value={x.slug}>{x.make} {x.model}</option>)}</select></div>
        <div><label htmlFor="tm">Trip distance (miles)</label><input id="tm" inputMode="numeric" value={miles} onChange={(e) => setMiles(e.target.value)} /></div>
        <div><label htmlFor="tp">Fast charging price (¢/kWh)</label><input id="tp" inputMode="decimal" value={pub} onChange={(e) => setPub(e.target.value)} /></div>
      </div>
      <div className="grid g4" style={{ marginTop: 16 }}>
        <div className="stat hi"><div className="k">Fast charging</div><div className="v">{usd(kwh * (parseFloat(pub) || 0) / 100)}</div></div>
        <div className="stat"><div className="k">At home rate</div><div className="v">{usd(kwh * homeCents / 100)}</div></div>
        <div className="stat"><div className="k">Energy used</div><div className="v">{Math.round(kwh)} kWh</div></div>
        <div className="stat"><div className="k">Charging stops*</div><div className="v">{stops}</div></div>
      </div>
      <div className="grid g3" style={{ marginTop: 16 }}>
        <div><label htmlFor="tg">Gas price ($/gal)</label><input id="tg" inputMode="decimal" value={gas} onChange={(e) => setGas(e.target.value)} /></div>
        <div><label htmlFor="tmpg">Gas car MPG</label><input id="tmpg" inputMode="decimal" value={mpg} onChange={(e) => setMpg(e.target.value)} /></div>
        <div className="stat"><div className="k">Same trip on gas</div><div className="v">{usd(mi / (parseFloat(mpg) || 1) * (parseFloat(gas) || 0))}</div></div>
      </div>
      <p className="note" style={{ marginTop: 12 }}>*Rough estimate assuming you start full and charge after using about 70% of the EPA range ({m.rangeMi} mi).</p>
    </div>
  );
}
