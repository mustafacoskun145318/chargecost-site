import { EU_MODELS, getCountry, modelName, kwh100km, type EvModel, type EuCountry } from "@/lib/data";

export function euCosts(c: EuCountry, m: EvModel) {
  const km = c.distanceUnit === "km";
  const kwhPerUnit = km ? m.kwh100mi / 100 / 1.609344 : m.kwh100mi / 100;
  const year = kwhPerUnit * c.defaultDistance * c.pricePerKwh;
  const fuelYear = km ? (c.defaultDistance / 100) * c.defaultEconomy * c.fuelPrice : (c.defaultDistance / c.defaultEconomy) * 4.54609 * c.fuelPrice;
  return { year, month: year / 12, per100: kwhPerUnit * 100 * c.pricePerKwh, full: (m.rangeMi * m.kwh100mi / 100) * c.pricePerKwh, fuelYear };
}
export const money = (c: EuCountry, n: number, d = 0) =>
  n.toLocaleString(c.locale, { style: "currency", currency: c.currency, minimumFractionDigits: d, maximumFractionDigits: d });

export const TXT = {
  en: {
    home: "Home", indexTitle: "EV Charging Cost Calculator UK",
    indexH1: "How much does it cost to charge an electric car in the UK?",
    indexLead: (c: EuCountry) => `Home charging costs for every EV at the current price cap rate of ${(c.pricePerKwh * 100).toFixed(2)}p per kWh, plus a comparison with petrol.`,
    tableH: "Charging cost for every EV (UK)", car: "Car", eff: "kWh/100 mi", month: "Per month", full: "Full charge",
    modelTitle: (m: EvModel, c: EuCountry, v: string) => `${modelName(m)} Charging Cost UK: ${v} per Full Charge`,
    modelH1: (m: EvModel) => `How much does it cost to charge a ${modelName(m)} in the UK?`,
    modelLead: (m: EvModel, c: EuCountry, f: string, mo: string) => `At the Ofgem price cap rate of ${(c.pricePerKwh * 100).toFixed(2)}p per kWh, a full charge of the ${modelName(m)} costs about ${f} at home. Driving ${c.defaultDistance.toLocaleString("en-GB")} miles a year, that's roughly ${mo} a month.`,
    vsPetrol: (s: string, save: boolean) => `Compared with a ${45} mpg petrol car, home charging ${save ? "saves" : "costs"} about ${s} a year.`,
    calc: "Calculate with your own numbers", source: "Sources", effNote: (m: EvModel) => `Efficiency: ${m.kwh100mi} kWh per 100 miles (EPA rating; UK WLTP figures may differ).`,
    other: "Other EVs",
  },
  de: {
    home: "Start", indexTitle: "E-Auto Ladekosten Rechner Deutschland",
    indexH1: "Was kostet es, ein Elektroauto in Deutschland zu laden?",
    indexLead: (c: EuCountry) => `Ladekosten zu Hause für jedes E-Auto beim durchschnittlichen Haushaltsstrompreis von ${(c.pricePerKwh * 100).toFixed(2).replace(".", ",")} Cent pro kWh, im Vergleich zum Benziner.`,
    tableH: "Ladekosten für alle E-Autos (Deutschland)", car: "Auto", eff: "kWh/100 km", month: "Pro Monat", full: "Volle Ladung",
    modelTitle: (m: EvModel, c: EuCountry, v: string) => `${modelName(m)} Ladekosten: ${v} pro Vollladung`,
    modelH1: (m: EvModel) => `Was kostet es, einen ${modelName(m)} zu laden?`,
    modelLead: (m: EvModel, c: EuCountry, f: string, mo: string) => `Beim durchschnittlichen Haushaltsstrompreis von ${(c.pricePerKwh * 100).toFixed(2).replace(".", ",")} Cent pro kWh kostet eine volle Ladung des ${modelName(m)} zu Hause etwa ${f}. Bei ${c.defaultDistance.toLocaleString("de-DE")} km pro Jahr sind das rund ${mo} im Monat.`,
    vsPetrol: (s: string, save: boolean) => `Im Vergleich zu einem Benziner mit 7 l/100 km ${save ? "sparen Sie" : "zahlen Sie zusätzlich"} etwa ${s} pro Jahr.`,
    calc: "Mit eigenen Zahlen berechnen", source: "Quellen", effNote: (m: EvModel) => `Verbrauch: ${kwh100km(m).toString().replace(".", ",")} kWh pro 100 km (umgerechnet aus dem EPA-Wert; WLTP-Angaben können abweichen).`,
    other: "Weitere E-Autos",
  },
};
export { EU_MODELS, getCountry };
