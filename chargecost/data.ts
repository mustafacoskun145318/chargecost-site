import models from "@/data/ev-models.json";
import statesFile from "@/data/us-states.json";
import europe from "@/data/europe.json";
import cities from "@/data/us-cities.json";

export type EvModel = {
  slug: string; make: string; model: string; year: number; firstYear: number; used: boolean;
  kwh100mi: number; kwh100miMin: number; kwh100miMax: number;
  rangeMi: number; trims: number; vclass: string; category: "car" | "suv" | "truck" | "van";
};
export type UsState = { slug: string; name: string; abbr: string; centsPerKwh: number };

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://chargecost.com").replace(/\/$/, "");
export const SITE_NAME = "ChargeCost";

export const MODELS = models as EvModel[];
export const CURRENT = MODELS.filter((m) => !m.used);
export const USED = MODELS.filter((m) => m.used);
export const STATES = statesFile.states as UsState[];
export const PRICE_SOURCE = statesFile.source;
export const PRICE_YEAR = statesFile.year;

export const DEFAULT_MILES_PER_YEAR = 12000;
export const DEFAULT_GAS_PRICE = 3.78; // AAA national average regular, Nov 17 2026
export const DEFAULT_GAS_MPG = 28;
export const PUBLIC_DC_PRICE = 0.42; // AAA national average at public EV chargers, $/kWh (fall 2026)

// U.S. average residential price (EIA "U.S. Total", weighted by sales)
export const NATIONAL_AVG_CENTS = statesFile.usAverage;
export const PRICE_PERIOD = statesFile.period;

export const getModel = (slug: string) => MODELS.find((m) => m.slug === slug);
export const getState = (slug: string) => STATES.find((s) => s.slug === slug);
export const modelName = (m: EvModel) => `${m.make} ${m.model}`;
export const yearLabel = (m: EvModel) => (m.used ? `${m.firstYear === m.year ? m.year : `${m.firstYear}–${m.year}`} (used)` : `${m.year}`);

export function costs(m: EvModel, centsPerKwh: number, milesPerYear = DEFAULT_MILES_PER_YEAR) {
  const perKwh = centsPerKwh / 100;
  const per100 = m.kwh100mi * perKwh;
  const perMile = per100 / 100;
  const fullCharge = ((m.rangeMi * m.kwh100mi) / 100) * perKwh;
  const perYear = perMile * milesPerYear;
  return { perMile, per100, fullCharge, perMonth: perYear / 12, perYear };
}
export const gasPerYear = (mi = DEFAULT_MILES_PER_YEAR, mpg = DEFAULT_GAS_MPG, price = DEFAULT_GAS_PRICE) => (mi / mpg) * price;

export const usd = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits });

export const POPULAR = [
  "tesla-model-y", "tesla-model-3", "chevrolet-equinox-ev", "ford-mustang-mach-e", "hyundai-ioniq-5",
  "kia-ev6", "rivian-r1s", "ford-f-150-lightning", "honda-prologue", "nissan-leaf", "kia-ev9", "volkswagen-id-4",
];

/* ---------- comparisons ---------- */
export type Pair = { slug: string; a: EvModel; b: EvModel };
export const PAIRS: Pair[] = (() => {
  const out: Pair[] = [];
  const list = [...CURRENT].sort((x, y) => x.slug.localeCompare(y.slug));
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++)
      if (list[i].category === list[j].category)
        out.push({ slug: `${list[i].slug}-vs-${list[j].slug}`, a: list[i], b: list[j] });
  return out;
})();
export const getPair = (slug: string) => PAIRS.find((p) => p.slug === slug);
export const pairsFor = (m: EvModel, n = 8) =>
  PAIRS.filter((p) => p.a.slug === m.slug || p.b.slug === m.slug)
    .sort((x, y) => {
      const ox = x.a.slug === m.slug ? x.b : x.a, oy = y.a.slug === m.slug ? y.b : y.a;
      const px = POPULAR.includes(ox.slug) ? 0 : 1, py = POPULAR.includes(oy.slug) ? 0 : 1;
      return px - py || Math.abs(ox.kwh100mi - m.kwh100mi) - Math.abs(oy.kwh100mi - m.kwh100mi);
    }).slice(0, n);

/* ---------- road trips ---------- */
export type City = { slug: string; name: string; state: string; lat: number; lon: number };
export const CITIES = cities.cities as City[];
const hav = (a: City, b: City) => {
  const R = 3958.8, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
export type Trip = { slug: string; from: City; to: City; miles: number };
export const TRIPS: Trip[] = cities.routes.map(([f, t]) => {
  const from = CITIES.find((c) => c.slug === f)!, to = CITIES.find((c) => c.slug === t)!;
  return { slug: `${f}-to-${t}`, from, to, miles: Math.round((hav(from, to) * 1.2) / 10) * 10 };
});
export const getTrip = (slug: string) => TRIPS.find((t) => t.slug === slug);

/* ---------- Europe ---------- */
export type EuCountry = (typeof europe.countries)[number];
export const COUNTRIES = europe.countries;
export const getCountry = (code: string) => COUNTRIES.find((c) => c.code === code);
const EU_MAKES = new Set(["Audi","BMW","Cadillac","Fiat","Ford","Genesis","Hyundai","Jaguar","Kia","Lexus","Lotus","Lucid","MINI","Maserati","Mazda","Mercedes-Benz","Nissan","Polestar","Porsche","Rolls-Royce","Subaru","Tesla","Toyota","Volkswagen","Volvo","smart"]);
const EU_SKIP = new Set(["tesla-cybertruck","ford-f-150-lightning","cadillac-celestiq","cadillac-optiq","cadillac-vistiq","lucid-gravity","subaru-trailseeker","subaru-uncharted","toyota-c-hr-electric","lexus-tz","mazda-mx-30"]);
export const EU_MODELS = MODELS.filter((m) => EU_MAKES.has(m.make) && !EU_SKIP.has(m.slug) && m.category !== "truck");
export const kwh100km = (m: EvModel) => Math.round((m.kwh100mi / 1.609344) * 10) / 10;
