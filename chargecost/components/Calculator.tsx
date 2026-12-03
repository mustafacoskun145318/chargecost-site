"use client";
import { useMemo, useState } from "react";
import modelsJson from "@/data/ev-models.json";
import statesJson from "@/data/us-states.json";
import type { EvModel, UsState } from "@/lib/data";

const models = modelsJson as EvModel[];
const states = statesJson.states as UsState[];
const DEFAULTS = { miles: 12000, gasPrice: 3.91, mpg: 28 };

type Props = { initialModel?: string; initialState?: string };
const usd = (n: number, d = 0) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: d, maximumFractionDigits: d });
const num = (v: string) => parseFloat(v.replace(",", "."));

export default function Calculator({ initialModel, initialState }: Props) {
  const defaults = DEFAULTS;
  const [modelSlug, setModel] = useState(initialModel ?? "tesla-model-y");
  const [stateSlug, setState] = useState(initialState ?? "california");
  const [rate, setRate] = useState(String(states.find((s) => s.slug === (initialState ?? "california"))!.centsPerKwh));
  const [miles, setMiles] = useState(String(defaults.miles));
  const [gas, setGas] = useState(String(defaults.gasPrice));
  const [mpg, setMpg] = useState(String(defaults.mpg));

  const m = models.find((x) => x.slug === modelSlug)!;
  const st = states.find((s) => s.slug === stateSlug)!;
  const r = useMemo(() => {
    const perKwh = (num(rate) || 0) / 100, mi = num(miles) || 0;
    const perMile = (m.kwh100mi / 100) * perKwh, year = perMile * mi;
    const gasYear = (mi / (num(mpg) || 1)) * (num(gas) || 0);
    return { perMile, month: year / 12, year, full: ((m.rangeMi * m.kwh100mi) / 100) * perKwh, gasYear, save: gasYear - year };
  }, [m, rate, miles, gas, mpg]);
  const max = Math.max(r.year, r.gasYear, 1);
  const brands = Array.from(new Set(models.map((x) => x.make)));

  return (
    <div>
      <div className="calc">
        <div className="card inputs">
          <div className="full">
            <label htmlFor="car">Your electric car</label>
            <select id="car" value={modelSlug} onChange={(e) => setModel(e.target.value)}>
              {brands.map((b) => (
                <optgroup key={b} label={b}>
                  {models.filter((x) => x.make === b).map((x) => <option key={x.slug} value={x.slug}>{x.make} {x.model}{x.used ? " (used)" : ""}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="st">State</label>
            <select id="st" value={stateSlug} onChange={(e) => { setState(e.target.value); const s = states.find((x) => x.slug === e.target.value); if (s) setRate(String(s.centsPerKwh)); }}>
              {states.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="rate">Electricity, ¢ per kWh</label>
            <input id="rate" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
          </div>
          <div className="full">
            <label htmlFor="mi">Miles you drive per year</label>
            <input id="mi" inputMode="numeric" value={miles} onChange={(e) => setMiles(e.target.value)} />
          </div>
          <div className="sep">Compare with a gas car</div>
          <div>
            <label htmlFor="gas">Gas, $ per gallon</label>
            <input id="gas" inputMode="decimal" value={gas} onChange={(e) => setGas(e.target.value)} />
          </div>
          <div>
            <label htmlFor="mpg">Gas car MPG</label>
            <input id="mpg" inputMode="decimal" value={mpg} onChange={(e) => setMpg(e.target.value)} />
          </div>
        </div>

        <div className="display" aria-live="polite">
          <div className="car"><span className="dot" />{m.make} {m.model} in {st.name}</div>
          <div className="readout">{usd(r.month)}<small>a month</small></div>
          <div className="sub">{usd(r.year)} a year to charge at home</div>
          <div className="bars">
            <div className="barrow"><span>Electric</span><div className="track"><div className="fill ev" style={{ width: `${(r.year / max) * 100}%` }} /></div><span className="amt">{usd(r.year)}</span></div>
            <div className="barrow"><span>Gas</span><div className="track"><div className="fill gas" style={{ width: `${(r.gasYear / max) * 100}%` }} /></div><span className="amt">{usd(r.gasYear)}</span></div>
          </div>
          <div className="savings">
            <div><div className="minor" style={{ textAlign: "left" }}>{r.save >= 0 ? "You save" : "Extra cost"}</div><div className="big">{usd(Math.abs(r.save))} a year</div></div>
            <div className="minor">Full charge {usd(r.full, 2)}<br />{(r.perMile * 100).toFixed(1)}¢ per mile</div>
          </div>
        </div>
      </div>
      <p className="calc-note">{m.make} {m.model}: {m.kwh100mi} kWh per 100 miles, up to {m.rangeMi} miles of range (EPA). Home charging; public fast chargers usually cost 2–3× more.</p>
    </div>
  );
}
