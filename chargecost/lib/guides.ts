// Guide articles. Numbers are computed from the site's data (lib/data) or taken from the
// sources listed on each guide. Keep claims hedged where they vary by person, car or utility.
import { CURRENT, STATES, NATIONAL_AVG_CENTS, PUBLIC_DC_PRICE, DEFAULT_GAS_PRICE, DEFAULT_GAS_MPG,
  DEFAULT_MILES_PER_YEAR, costs, gasPerYear, usd, modelName, getModel, type EvModel } from "@/lib/data";

export type Block =
  | { h: string }
  | { p: string }
  | { list: string[] }
  | { table: { head: string[]; rows: (string | number)[][] } };
export type Faq = { q: string; a: string };
export type Guide = {
  slug: string; title: string; description: string; updated: string;
  blocks: Block[]; faq: Faq[]; sources: { name: string; url: string }[];
};

/* ---------- shared numbers ---------- */
const UPDATED = "December 2026";
const AVG = NATIONAL_AVG_CENTS;                 // ¢/kWh, EIA U.S. residential, Jan–Sep 2026
const PUB = Math.round(PUBLIC_DC_PRICE * 100);  // ¢/kWh, AAA public charging average
const MI = DEFAULT_MILES_PER_YEAR;
const byPrice = [...STATES].sort((a, b) => a.centsPerKwh - b.centsPerKwh);
const cheap = byPrice.slice(0, 10), pricey = byPrice.slice(-10).reverse();
const m = (s: string) => getModel(s)!;
const modelY = m("tesla-model-y"), model3 = m("tesla-model-3");
const avgEff = Math.round((CURRENT.reduce((a, x) => a + x.kwh100mi, 0) / CURRENT.length) * 10) / 10;
const per100 = (eff: number, cents: number) => (eff * cents) / 100;
const yearCost = (eff: number, cents: number, mi = MI) => (eff / 100) * mi * (cents / 100);
const gasYear = gasPerYear();
const gas100 = (100 / DEFAULT_GAS_MPG) * DEFAULT_GAS_PRICE;
const efficient = [...CURRENT].sort((a, b) => a.kwh100mi - b.kwh100mi).slice(0, 10);
const thirsty = [...CURRENT].sort((a, b) => b.kwh100mi - a.kwh100mi).slice(0, 5);
const teslas = ["tesla-model-3", "tesla-model-y", "tesla-model-s", "tesla-model-x", "tesla-cybertruck"].map(m).filter(Boolean) as EvModel[];
const c = (n: number) => `${n.toFixed(1)}¢`;
const fmtList = (xs: string[]) => xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1];
const hi = STATES.find((s) => s.name === "Hawaii")!, nd = STATES.find((s) => s.name === "North Dakota")!;

const SRC = {
  eia: { name: "U.S. EIA, Electric Power Monthly, Table 5.6.B (Jan–Sep 2026)", url: "https://www.eia.gov/electricity/monthly/" },
  epa: { name: "U.S. EPA fuel economy data (fueleconomy.gov)", url: "https://www.fueleconomy.gov/" },
  aaaGas: { name: "AAA national gas price averages", url: "https://gasprices.aaa.com/" },
  aaaEv: { name: "AAA EV charging price averages", url: "https://gasprices.aaa.com/ev-charging/" },
  aaaTemp: { name: "AAA study on temperature and EV efficiency (May 2026)", url: "https://newsroom.aaa.com/2026/05/aaa-study-reveals-temperature-impacts-on-ev-and-hybrid-performance-efficiency-and-costs" },
  afdc: { name: "U.S. DOE Alternative Fuels Data Center: 30C tax credit", url: "https://afdc.energy.gov/laws/10513" },
  afdcCharge: { name: "U.S. DOE Alternative Fuels Data Center: charging at home", url: "https://afdc.energy.gov/fuels/electricity-charging-home" },
};

/* ---------- guides ---------- */
export const GUIDES: Guide[] = [
  {
    slug: "how-much-does-it-cost-to-charge-an-electric-car",
    title: "How Much Does It Cost to Charge an Electric Car? (2026)",
    description: `Charging an EV at home costs about ${usd(per100(avgEff, AVG), 2)} per 100 miles in the U.S. on average. Here's the math, the state-by-state range and what changes your bill.`,
    updated: UPDATED,
    blocks: [
      { p: `The short answer: charging a typical electric car at home in the United States costs roughly ${usd(per100(avgEff, AVG), 2)} per 100 miles. That combines the average efficiency of EVs on sale today (${avgEff} kWh per 100 miles, based on EPA ratings) with the U.S. average residential electricity price of ${c(AVG)} per kWh for January to September 2026, as reported by the U.S. Energy Information Administration (EIA).` },
      { p: `If you drive ${MI.toLocaleString()} miles a year, that works out to about ${usd(yearCost(avgEff, AVG))} a year, or roughly ${usd(yearCost(avgEff, AVG) / 12)} a month. For comparison, a ${DEFAULT_GAS_MPG} MPG gas car at $${DEFAULT_GAS_PRICE.toFixed(2)} a gallon would cost about ${usd(gasYear)} a year in fuel.` },
      { h: "Cost to charge popular EVs at the U.S. average rate" },
      { table: { head: ["Car", "kWh/100 mi", "Full charge", "Per month"], rows:
        ["tesla-model-y", "tesla-model-3", "chevrolet-equinox-ev", "ford-mustang-mach-e", "hyundai-ioniq-5", "ford-f-150-lightning"].map(m).filter(Boolean)
          .map((x) => { const k = costs(x, AVG); return [modelName(x), x.kwh100mi, usd(k.fullCharge, 2), usd(k.perMonth)]; }) } },
      { p: `"Full charge" here means filling the battery from empty to the car's full EPA range at home. Most people rarely charge from 0% to 100%, so a typical overnight top-up costs much less.` },
      { h: "The three things that decide your charging cost" },
      { list: [
        `Your electricity price. This matters more than anything else. In 2026 the cheapest state for home electricity was ${nd.name} at about ${c(nd.centsPerKwh)} per kWh, while ${hi.name} was about ${c(hi.centsPerKwh)}. That is almost a ${(hi.centsPerKwh / nd.centsPerKwh).toFixed(1)}× difference for charging the exact same car.`,
        `Your car's efficiency. EPA ratings range from under 25 kWh per 100 miles for the most efficient sedans to more than 45 kWh for large trucks and heavy SUVs. A less efficient EV can cost nearly twice as much to drive the same distance.`,
        `Where you charge. Public DC fast chargers usually cost far more per kWh than home electricity. AAA's national average for public charging is about ${PUB}¢ per kWh, more than double the average home rate.`,
      ] },
      { h: "Home charging vs public charging" },
      { p: `Most EV owners do the bulk of their charging at home, overnight. Using a Tesla Model Y (${modelY.kwh100mi} kWh per 100 miles) as an example, driving 100 miles costs about ${usd(per100(modelY.kwh100mi, AVG), 2)} at the average home rate, versus about ${usd(per100(modelY.kwh100mi, PUB), 2)} at an average public fast charger. If you rely mostly on fast charging, much of an EV's fuel savings over gas disappears.` },
      { h: "How to find your exact cost" },
      { p: "Look at your electricity bill and divide the energy charges by the number of kWh you used. That gives you your real price per kWh, which may be lower than average if you are on a time-of-use or EV plan, or higher if your utility adds large delivery fees. Then enter that number in our calculator along with your car and how many miles you drive." },
      { p: "Remember that charging is only part of the cost of owning an EV. Purchase price, insurance, tires and depreciation also matter, and they vary a lot between models." },
    ],
    faq: [
      { q: "How much does it cost to fully charge an electric car?", a: `At the 2026 U.S. average home rate of ${c(AVG)}/kWh, a full charge for a typical EV costs roughly $10 to $20, depending on battery size. Large trucks with big batteries can cost more than $25.` },
      { q: "Is it cheaper to charge an EV than to buy gas?", a: `At home, usually yes. A typical EV costs about ${usd(per100(avgEff, AVG), 2)} per 100 miles versus about ${usd(gas100, 2)} for a ${DEFAULT_GAS_MPG} MPG gas car at $${DEFAULT_GAS_PRICE.toFixed(2)}/gallon. Public fast charging narrows that gap.` },
      { q: "Does charging an EV raise my electric bill a lot?", a: `For ${MI.toLocaleString()} miles a year, a typical EV adds roughly ${usd(yearCost(avgEff, AVG) / 12)} a month at the national average rate. In high-price states it can be two to three times that.` },
    ],
    sources: [SRC.eia, SRC.epa, SRC.aaaEv, SRC.aaaGas],
  },
  {
    slug: "ev-vs-gas-cost",
    title: "Electric Car vs Gas Car: Which Is Cheaper to Fuel in 2026?",
    description: "A side-by-side look at what it costs to drive on electricity versus gasoline in the U.S., with home charging, fast charging and gas compared.",
    updated: UPDATED,
    blocks: [
      { p: `For most drivers who can charge at home, an electric car is much cheaper to fuel than a gas car. At 2026 prices, a typical EV costs about ${usd(per100(avgEff, AVG), 2)} per 100 miles to charge at home, while a ${DEFAULT_GAS_MPG} MPG gas car costs about ${usd(gas100, 2)} per 100 miles with gas at $${DEFAULT_GAS_PRICE.toFixed(2)} a gallon (AAA national average, November 2026).` },
      { h: "Yearly fuel cost: Tesla Model 3 vs a gas car" },
      { p: `Here is a real example using the Tesla Model 3 (${model3.kwh100mi} kWh per 100 miles) and ${MI.toLocaleString()} miles a year:` },
      { table: { head: ["Option", "Per 100 miles", "Per year"], rows: [
        ["Gas car (28 MPG)", usd(gas100, 2), usd(gasYear)],
        [`Public fast charging only (~${PUB}¢/kWh)`, usd(per100(model3.kwh100mi, PUB), 2), usd(yearCost(model3.kwh100mi, PUB))],
        [`Home charging (${c(AVG)}/kWh)`, usd(per100(model3.kwh100mi, AVG), 2), usd(yearCost(model3.kwh100mi, AVG))],
      ] } },
      { p: `Charging at home saves about ${usd(gasYear - yearCost(model3.kwh100mi, AVG))} a year compared with the gas car. Relying only on public fast chargers still saves money, but only about ${usd(gasYear - yearCost(model3.kwh100mi, PUB))} a year.` },
      { h: "When an EV saves the most" },
      { list: [
        "You can charge at home, ideally overnight on an off-peak or EV rate.",
        `You live in a state with low electricity prices, such as ${fmtList(cheap.slice(0, 4).map((x) => x.name))}.`,
        "You drive a lot of miles every year, so the per-mile savings add up.",
        "You are comparing against a less efficient gas vehicle, like a pickup or large SUV.",
      ] },
      { h: "When the gap shrinks" },
      { list: [
        "You rely mostly on public DC fast charging.",
        `You live where electricity is expensive. In ${hi.name}, for example, home electricity averaged about ${c(hi.centsPerKwh)} per kWh in 2026.`,
        "You compare against a very efficient hybrid that gets 45 to 50 MPG.",
        "You drive in very cold weather, which raises energy use per mile for EVs (and, to a lesser degree, for gas cars).",
      ] },
      { h: "Fuel savings over five years" },
      { table: { head: ["Years", "Gas car fuel", "EV home charging", "Saved"], rows: [1, 2, 3, 4, 5].map((y) => [y, usd(gasYear * y), usd(yearCost(model3.kwh100mi, AVG) * y), usd((gasYear - yearCost(model3.kwh100mi, AVG)) * y)]) } },
      { p: "These totals assume today's prices stay the same, which they won't. Gas prices tend to swing more from month to month, while residential electricity prices usually change more slowly, though they have been rising in many states." },
      { h: "How the comparison changes by state" },
      { table: { head: ["State", "Home ¢/kWh", "Model 3 per year", "Saved vs gas"],
        rows: [cheap[0], STATES.find((s) => s.name === "Texas")!, STATES.find((s) => s.name === "Florida")!, STATES.find((s) => s.name === "New York")!, STATES.find((s) => s.name === "California")!, hi]
          .map((s) => { const y = yearCost(model3.kwh100mi, s.centsPerKwh); return [s.name, s.centsPerKwh.toFixed(2), usd(y), usd(gasYear - y)]; }) } },
      { p: "Gas prices also differ by state, so in places where both gas and electricity are expensive, like California, the savings can still be large. Enter your local gas price in our calculator for an exact comparison." },
      { h: "Fuel is only part of the picture" },
      { p: "EVs generally need less routine maintenance, with no oil changes and less brake wear thanks to regenerative braking. On the other hand, purchase prices, insurance and tire costs can be higher for some models. Note that the federal tax credit for buying a new EV ended on September 30, 2025, so the upfront price comparison has changed compared with previous years." },
      { p: "To compare your own situation, use our calculator with your car, your state and your local gas price. Small changes in these numbers can make a big difference." },
    ],
    faq: [
      { q: "How much do you save per year with an EV?", a: `With home charging at the U.S. average rate, a Tesla Model 3 driven ${MI.toLocaleString()} miles a year saves about ${usd(gasYear - yearCost(model3.kwh100mi, AVG))} a year in fuel compared with a 28 MPG gas car at $${DEFAULT_GAS_PRICE.toFixed(2)}/gallon.` },
      { q: "Is fast charging more expensive than gas?", a: `Usually not, but it is close. At about ${PUB}¢/kWh, an efficient EV still costs a little less per mile than a 28 MPG gas car. Less efficient EVs on fast chargers can match or exceed the cost of gas.` },
    ],
    sources: [SRC.eia, SRC.epa, SRC.aaaGas, SRC.aaaEv],
  },
  {
    slug: "level-1-vs-level-2-vs-dc-fast-charging",
    title: "Level 1 vs Level 2 vs DC Fast Charging: Speed and Cost Explained",
    description: "The three ways to charge an electric car, how fast each one is, what each costs and which one you actually need.",
    updated: UPDATED,
    blocks: [
      { p: "There are three main ways to charge an electric car in the U.S.: Level 1 (a regular wall outlet), Level 2 (a 240-volt home or public charger) and DC fast charging (high-power public stations, usually along highways). They differ mainly in speed and in what you pay per kWh." },
      { table: { head: ["Type", "Power source", "Typical range added", "Where"], rows: [
        ["Level 1", "120 V household outlet", "About 3–5 miles per hour", "Home"],
        ["Level 2", "240 V circuit", "About 20–40 miles per hour", "Home, work, parking garages"],
        ["DC fast charging", "High-power DC station", "Hundreds of miles in under an hour", "Highways, charging networks"],
      ] } },
      { h: "Level 1: a regular wall outlet" },
      { p: "Level 1 charging uses a standard 120-volt outlet and the portable cable that comes with many EVs. It is slow, adding only a few miles of range per hour, so a full night of charging adds roughly 30 to 50 miles. That can be enough if you drive short distances every day and can plug in every night." },
      { p: `Cost: you pay your normal home electricity rate. At the 2026 U.S. average of ${c(AVG)}/kWh, it is one of the cheapest ways to charge, just slow.` },
      { h: "Level 2: the home charging standard" },
      { p: "Level 2 uses a 240-volt circuit, the same type that powers an electric dryer or oven. Most home chargers and many workplace and parking-garage chargers are Level 2. They typically add about 20 to 40 miles of range per hour, enough to fill most EVs overnight." },
      { p: "Cost: at home, you pay your normal electricity rate, just like Level 1. Installing a Level 2 charger is an upfront cost, though. Most estimates put a typical installation between about $800 and $2,500 including the charger, depending on your electrical panel and how far the charger is from it. See our home charger installation guide for details." },
      { h: "DC fast charging: for road trips" },
      { p: "DC fast chargers deliver power directly to the battery at high speed. Depending on the car and the station, they can add a large share of the battery's range in 20 to 40 minutes. Charging slows down as the battery fills, so fast charging to about 80% is usually quicker than waiting for 100%." },
      { p: `Cost: much higher than home charging. AAA's national average for public EV charging was about ${PUB}¢ per kWh in fall 2026, more than double the average home rate. Some networks charge per minute instead of per kWh, add idle fees if you stay plugged in after charging, or offer cheaper rates with a monthly membership.` },
      { h: "What it means for your wallet" },
      { table: { head: ["Charging type", "Tesla Model Y per 100 miles"], rows: [
        [`Home (Level 1 or 2) at ${c(AVG)}/kWh`, usd(per100(modelY.kwh100mi, AVG), 2)],
        [`DC fast charging at ~${PUB}¢/kWh`, usd(per100(modelY.kwh100mi, PUB), 2)],
        [`Gas car, ${DEFAULT_GAS_MPG} MPG`, usd(gas100, 2)],
      ] } },
      { h: "Which one do you need?" },
      { list: [
        "Short daily commute and an outlet near your parking spot: Level 1 may be enough.",
        "Longer daily driving, a large battery or more than one EV: Level 2 at home is worth it.",
        "Road trips or no home charging: you will rely on DC fast charging, so expect higher costs per mile.",
      ] },
    ],
    faq: [
      { q: "How fast is Level 2 charging?", a: "Level 2 typically adds about 20 to 40 miles of range per hour, depending on the charger's power and the car." },
      { q: "Is fast charging bad for the battery?", a: "Occasional DC fast charging is normal and designed for. Many manufacturers suggest using slower AC charging for everyday use and fast charging mainly on trips." },
      { q: "Why is public fast charging so expensive?", a: "Fast charging stations are expensive to build and often pay high demand charges to utilities, which is reflected in the price per kWh." },
    ],
    sources: [SRC.afdcCharge, SRC.aaaEv, SRC.eia, SRC.epa],
  },
  {
    slug: "cheapest-time-to-charge-your-ev",
    title: "What Is the Cheapest Time to Charge Your EV?",
    description: "Time-of-use electricity plans can cut your EV charging cost. Here's how they work, what to look for and how much you could save.",
    updated: UPDATED,
    blocks: [
      { p: "For most EV owners, the cheapest time to charge is late at night. Many U.S. utilities offer time-of-use (TOU) plans where electricity costs less overnight and more during the late afternoon and evening, when demand on the grid peaks. Some also offer dedicated EV plans with especially low overnight rates." },
      { h: "How time-of-use plans work" },
      { p: "Instead of paying one flat price per kWh all day, a TOU plan splits the day into periods:" },
      { list: [
        "Off-peak (often late night to early morning): the lowest price.",
        "Mid-peak or shoulder (some plans): a medium price.",
        "On-peak (often late afternoon and evening on weekdays): the highest price.",
      ] },
      { p: "The exact hours and prices vary by utility and season. Some plans also charge a small monthly fee for a separate EV meter." },
      { h: "Why it matters so much for EVs" },
      { p: `An EV is often the single biggest electricity user in a home, and it sits parked for hours every night. Shifting that charging to off-peak hours is one of the easiest ways to save money. The national average residential price in 2026 was ${c(AVG)} per kWh, but off-peak EV rates in many areas are well below the average, while on-peak rates can be well above it.` },
      { h: "Example: how much the rate changes your yearly cost" },
      { table: { head: ["Price per kWh", "Tesla Model Y, 12,000 mi/yr"], rows: [10, 15, AVG, 25, 35].map((x) => [c(x), usd(yearCost(modelY.kwh100mi, x))]) } },
      { p: "Even a few cents per kWh makes a noticeable difference over a year of driving." },
      { h: "How to set it up" },
      { list: [
        "Look up the residential rate plans on your utility's website and compare their off-peak price with your current rate.",
        "Check which hours count as off-peak, including weekends and seasonal changes.",
        "Use your car's app or your home charger's app to schedule charging to start after the off-peak period begins.",
        "Enter your off-peak price in our calculator to see your new monthly cost.",
      ] },
      { h: "Scheduling options" },
      { list: [
        "Car app scheduling: most EVs let you set a charging start time or a departure time. The car then charges during the cheapest hours and finishes in time for your morning.",
        "Smart home chargers: many Level 2 chargers have their own schedules and can show how much energy you used each session.",
        "Utility programs: some utilities can pause or shift your charging during grid peaks in exchange for a bill credit. Read the rules before you sign up.",
      ] },
      { h: "Charging with solar panels" },
      { p: "If you have rooftop solar, the cheapest time to charge depends on how your utility credits your solar power. Where excess solar is credited at a low rate, charging during sunny midday hours, for example on weekends or if you work from home, can make the most of your own panels. Where you get full credit for exported power, overnight off-peak charging may still be best. Your utility's rules for solar customers decide which one wins." },
      { h: "Things to watch out for" },
      { list: [
        "TOU plans can make other appliances more expensive if you use them during peak hours, like running a dryer or air conditioning in the evening.",
        "Some plans have higher fixed monthly fees.",
        "If you have solar panels, the best plan may be different. Check your utility's rules for solar customers.",
      ] },
    ],
    faq: [
      { q: "Is it cheaper to charge an EV at night?", a: "On a time-of-use or EV plan, usually yes, because off-peak overnight rates are lower. On a flat-rate plan, the price is the same at any time." },
      { q: "Should I charge to 100% every night?", a: "Most manufacturers recommend a lower daily limit, often around 80%, for everyday driving, and charging to 100% before long trips. Check your owner's manual." },
    ],
    sources: [SRC.eia, SRC.afdcCharge, SRC.epa],
  },
  {
    slug: "home-ev-charger-installation",
    title: "Installing a Home EV Charger in 2026: Cost, Process and What Changed",
    description: "What a Level 2 home charger installation involves, what it typically costs in 2026, and what happened to the federal charger tax credit.",
    updated: UPDATED,
    blocks: [
      { p: "If you can park at home, a Level 2 charger is usually the most convenient way to own an EV. It lets you start every day with a full or nearly full battery at your home electricity rate. Here is what installation involves and what it usually costs." },
      { h: "What a typical installation includes" },
      { list: [
        "The charger itself (also called EVSE). Most home Level 2 units cost a few hundred dollars.",
        "A dedicated 240-volt circuit and breaker in your electrical panel.",
        "Wiring from the panel to your parking spot.",
        "A permit and inspection, required in many areas.",
      ] },
      { h: "How much does it cost?" },
      { p: "Estimates vary widely because every home is different. Industry estimates for 2026 generally put a typical Level 2 installation between about $800 and $2,500 including the charger, with some installers reporting an average around $1,700. Simple jobs with a nearby panel are at the low end; long wire runs, trenching or a panel upgrade push the cost higher." },
      { table: { head: ["What affects the price", "Why"], rows: [
        ["Distance from panel to parking spot", "Longer wire runs need more material and labor"],
        ["Electrical panel capacity", "An older or full panel may need an upgrade, which can cost more than the charger itself"],
        ["Indoor vs outdoor installation", "Outdoor installs may need weatherproof equipment or trenching"],
        ["Permits and local rules", "Permit fees and inspection requirements differ by city and state"],
        ["Charger choice", "Higher-power or smart chargers cost more"],
      ] } },
      { h: "What happened to the federal tax credit" },
      { p: "The federal Alternative Fuel Vehicle Refueling Property Credit (Section 30C), which covered 30% of a home charger installation up to $1,000 for eligible locations, ended for equipment placed in service after June 30, 2026. If your charger was installed and working by that date and you qualified, you may still be able to claim it on your 2026 tax return. New installations after that date no longer qualify for the federal credit." },
      { p: "Many states, cities and utilities still offer their own rebates or special EV electricity rates. Check your utility's website and your state energy office before you buy." },
      { h: "Do you actually need Level 2?" },
      { p: "Not always. If you drive 30 to 40 miles a day and can plug into a regular outlet every night, Level 1 charging may be enough, and it costs nothing to install. Level 2 makes sense if you drive more, have a large battery, share the car with others or want the flexibility of a quick top-up." },
      { h: "How long until it pays for itself?" },
      { p: `A home charger doesn't save money by itself; it mainly lets you avoid more expensive public charging. For a Tesla Model Y driven ${MI.toLocaleString()} miles a year, charging at home instead of at public fast chargers saves about ${usd(yearCost(modelY.kwh100mi, PUB) - yearCost(modelY.kwh100mi, AVG))} a year at average prices. At that rate, a $1,500 installation would pay for itself in under two years.` },
      { h: "Tips" },
      { list: [
        "Get at least two quotes from licensed electricians.",
        "Ask whether your panel can handle the new circuit before you buy a charger.",
        "Choose a charger with the right connector for your car (many new EVs use the NACS / Tesla-style connector).",
        "Ask your utility about EV rate plans when you install.",
      ] },
    ],
    faq: [
      { q: "How much does it cost to install a Level 2 charger at home?", a: "Typical 2026 estimates range from about $800 to $2,500 including the charger, depending mostly on your electrical panel and the wiring distance." },
      { q: "Is there still a tax credit for home EV chargers?", a: "The federal 30C credit ended for chargers placed in service after June 30, 2026. Some states and utilities still offer rebates." },
      { q: "Can I install an EV charger myself?", a: "Plugging a charger into an existing 240-volt outlet can be simple, but installing a new circuit should be done by a licensed electrician, and many areas require a permit." },
    ],
    sources: [SRC.afdc, SRC.afdcCharge, SRC.aaaEv, SRC.eia],
  },
  {
    slug: "how-to-calculate-ev-charging-cost",
    title: "How to Calculate Your EV Charging Cost (Simple Formula + Examples)",
    description: "The simple formula to work out what charging your electric car costs per mile, per month and per full charge, with worked examples.",
    updated: UPDATED,
    blocks: [
      { p: "You only need two numbers to calculate what your EV costs to charge: how much energy your car uses, and how much you pay for electricity." },
      { h: "The formulas" },
      { list: [
        "Cost per mile = (kWh per 100 miles ÷ 100) × price per kWh",
        "Cost per 100 miles = kWh per 100 miles × price per kWh",
        "Monthly cost = cost per mile × miles you drive per month",
        "Full charge = usable battery size (kWh) × price per kWh",
      ] },
      { h: "Step 1: find your car's efficiency" },
      { p: "Every EV sold in the U.S. has an EPA efficiency rating in kWh per 100 miles. It is on the window sticker and at fueleconomy.gov. Lower is better. Most EVs fall between about 25 and 45 kWh per 100 miles. The EPA figure already includes typical charging losses, which makes it a good number for cost estimates." },
      { h: "Step 2: find your electricity price" },
      { p: "Look at your electricity bill. Add up the energy-related charges (supply and delivery) and divide by the number of kWh you used. That is your all-in price per kWh. Fixed monthly fees don't change with your EV charging, so leave them out. If you don't have a bill handy, use your state's average from our state pages." },
      { h: "Worked example 1: Tesla Model 3 in Texas" },
      { p: (() => { const tx = STATES.find((s) => s.name === "Texas")!; const k = costs(model3, tx.centsPerKwh); return `The Model 3 uses ${model3.kwh100mi} kWh per 100 miles. Texas averaged ${c(tx.centsPerKwh)} per kWh in 2026. So each mile costs ${model3.kwh100mi} ÷ 100 × $${(tx.centsPerKwh / 100).toFixed(4)} = about ${(k.perMile * 100).toFixed(1)}¢. Driving 1,000 miles a month costs about ${usd(k.perMile * 1000)}.`; })() },
      { h: "Worked example 2: Ford F-150 Lightning in California" },
      { p: (() => { const ca = STATES.find((s) => s.name === "California")!; const f = m("ford-f-150-lightning"); const k = costs(f, ca.centsPerKwh); return `The F-150 Lightning uses about ${f.kwh100mi} kWh per 100 miles. California averaged ${c(ca.centsPerKwh)} per kWh. Each mile costs about ${(k.perMile * 100).toFixed(1)}¢, so 1,000 miles a month costs about ${usd(k.perMile * 1000)}. The same truck in a low-price state would cost less than half that.`; })() },
      { h: "Quick reference: cost per 100 miles" },
      { table: { head: ["Efficiency", "At 12¢/kWh", `At ${c(AVG)}/kWh`, "At 30¢/kWh", `At ${PUB}¢/kWh (fast charging)`],
        rows: [25, 30, 35, 40, 45].map((e) => [`${e} kWh/100 mi`, usd(per100(e, 12), 2), usd(per100(e, AVG), 2), usd(per100(e, 30), 2), usd(per100(e, PUB), 2)]) } },
      { h: "Battery size vs full charge cost" },
      { p: "To estimate the cost of a full charge, you can multiply the usable battery capacity by your price per kWh and add roughly 10% for charging losses. Our site uses a slightly different method that doesn't need the battery size: it multiplies the EPA range by the EPA efficiency, which already includes typical losses. Both give a similar answer. In practice, most drivers rarely charge from empty to full, so the cost of a normal overnight top-up is usually much smaller." },
      { h: "Things that change the real number" },
      { list: [
        "Weather: cold temperatures can raise energy use significantly. See our cold weather guide.",
        "Driving style: high highway speeds use more energy than city driving in an EV.",
        "Charging losses: Level 1 charging loses a bit more energy than Level 2.",
        "Rate plans: time-of-use plans can make overnight charging much cheaper.",
      ] },
      { p: "Our calculator does all of this math for you. Pick your car and state, adjust the price if you know your exact rate, and you'll see your cost per month, per year and per full charge." },
    ],
    faq: [
      { q: "What is a good kWh per 100 miles?", a: "Under about 28 kWh/100 mi is very efficient. Most EVs fall between 25 and 40; large trucks and heavy SUVs can exceed 45." },
      { q: "How do I find my price per kWh?", a: "Divide the energy charges on your electricity bill by the kWh you used that month. Leave out fixed monthly fees." },
    ],
    sources: [SRC.epa, SRC.eia, SRC.aaaEv],
  },
  {
    slug: "cold-weather-ev-range-and-charging-cost",
    title: "Does Cold Weather Make EVs More Expensive to Charge? (AAA 2026 Data)",
    description: "Why winter reduces EV range and raises charging costs, what AAA's 2026 testing found, and how to limit the effect.",
    updated: UPDATED,
    blocks: [
      { p: "Yes. In cold weather, an electric car uses more energy per mile, so the same trip costs more and you get less range from a full battery. Batteries are less efficient when cold, and the car also uses energy to heat the cabin and the battery itself." },
      { h: "What AAA's 2026 testing found" },
      { p: "In a study published in May 2026, AAA tested EVs on a chassis dynamometer (a treadmill for cars) at 20°F, 75°F and 95°F, with the cabin climate control set to 72°F. Compared with 75°F:" },
      { table: { head: ["Condition", "EV efficiency", "EV driving range"], rows: [
        ["Cold (20°F, heater on)", "35.6% lower", "39.0% lower"],
        ["Hot (95°F, A/C on)", "10.4% lower", "8.5% lower"],
      ] } },
      { p: "AAA also found that hybrids lost 22.8% of their fuel economy in the same cold test, so gas-powered cars are affected by cold too, just less dramatically." },
      { h: "What that means for your charging bill" },
      { p: (() => { const base = per100(modelY.kwh100mi, AVG); const cold = base / (1 - 0.356); return `If your EV's efficiency drops by about a third, your cost per mile rises by roughly half. For a Tesla Model Y at the U.S. average home rate, that is about ${usd(base, 2)} per 100 miles in mild weather versus roughly ${usd(cold, 2)} per 100 miles in 20°F weather with the heater running. Over a winter month of 1,000 miles, that's about ${usd((cold - base) * 10)} more.`; })() },
      { p: "Real-world results vary by car, temperature, trip length and how you use the heater. Short trips in freezing weather are hit hardest, because the car spends a large share of energy warming up." },
      { h: "How to reduce the winter penalty" },
      { list: [
        "Precondition the cabin and battery while the car is still plugged in, so the energy comes from the grid, not the battery.",
        "Use seat and steering-wheel heaters; they use far less energy than heating the whole cabin.",
        "Park in a garage when you can.",
        "Keep tires properly inflated; cold air lowers tire pressure.",
        "Combine short errands into one trip.",
        "If you're shopping for an EV and live somewhere cold, look for a heat pump, which heats the cabin more efficiently.",
      ] },
      { h: "Why cold weather hurts EVs more than gas cars" },
      { p: "A gas engine wastes a lot of energy as heat, and in winter that waste heat warms the cabin for free. An EV's motor is very efficient and produces little waste heat, so the car has to use battery energy to heat the cabin. Cold also slows the chemical reactions inside the battery, so the car may limit regenerative braking and use energy to warm the battery before it can charge quickly." },
      { h: "Heat pumps make a difference" },
      { p: "Many newer EVs use a heat pump instead of only a resistive heater. A heat pump moves heat from the outside air into the cabin rather than creating it from scratch, which takes much less energy in moderately cold weather. In very low temperatures the advantage shrinks, but it still helps. If you live somewhere with long winters, a heat pump is worth checking for when you compare models." },
      { h: "Planning a winter road trip" },
      { p: (() => { const r = Math.round(modelY.rangeMi * (1 - 0.39)); return `Using AAA's average 39% range loss at 20°F, a Tesla Model Y with an EPA range of ${modelY.rangeMi} miles might realistically cover around ${r} miles on a full charge in freezing weather. Plan charging stops closer together than you would in summer, precondition the battery on the way to a fast charger so it charges at full speed, and arrive with some buffer rather than running close to empty.`; })() },
      { h: "Should you worry about winter?" },
      { p: "For daily driving, most EV owners simply notice they charge a bit more often in winter. For road trips in cold weather, plan for less range per charge and possibly an extra charging stop. The yearly cost difference is still usually well in favor of home charging over gas." },
    ],
    faq: [
      { q: "How much range do EVs lose in winter?", a: "In AAA's 2026 tests at 20°F with the heater on, EVs lost about 39% of their driving range on average compared with 75°F." },
      { q: "Do gas cars lose efficiency in the cold too?", a: "Yes. In the same AAA study, hybrids lost about 23% of their fuel economy at 20°F." },
    ],
    sources: [SRC.aaaTemp, SRC.eia, SRC.epa],
  },
  {
    slug: "most-efficient-electric-cars",
    title: "The Most Efficient Electric Cars of 2026 (Cheapest to Charge)",
    description: "The EVs that use the least electricity per mile based on EPA ratings, and how much they cost to charge per month.",
    updated: UPDATED,
    blocks: [
      { p: `Efficiency is the EV version of MPG. It tells you how much electricity a car uses to drive 100 miles, in kWh. The lower the number, the less it costs to charge. Across the current EVs in our database, the average is ${avgEff} kWh per 100 miles.` },
      { h: "Top 10 most efficient EVs (EPA ratings)" },
      { table: { head: ["#", "Car", "kWh/100 mi", "Range", "Per month*"],
        rows: efficient.map((x, i) => [i + 1, modelName(x), x.kwh100mi, `${x.rangeMi} mi`, usd(costs(x, AVG).perMonth)]) } },
      { p: `*Home charging at the 2026 U.S. average of ${c(AVG)}/kWh and ${MI.toLocaleString()} miles a year. Ratings shown are for the median trim of each model; some trims are more or less efficient.` },
      { h: "The least efficient EVs" },
      { table: { head: ["Car", "kWh/100 mi", "Per month*"], rows: thirsty.map((x) => [modelName(x), x.kwh100mi, usd(costs(x, AVG).perMonth)]) } },
      { p: (() => { const a = efficient[0], z = thirsty[0]; return `The difference is big: the ${modelName(a)} costs about ${usd(costs(a, AVG).perYear)} a year to charge at the U.S. average rate, while the ${modelName(z)} costs about ${usd(costs(z, AVG).perYear)}.`; })() },
      { h: "Most efficient EV by type" },
      { table: { head: ["Type", "Most efficient model", "kWh/100 mi", "Per month*"],
        rows: (["car", "suv", "truck"] as const).map((cat) => { const x = [...CURRENT].filter((y) => y.category === cat).sort((a, b) => a.kwh100mi - b.kwh100mi)[0]; return x ? [cat === "car" ? "Car" : cat === "suv" ? "SUV / crossover" : "Pickup truck", modelName(x), x.kwh100mi, usd(costs(x, AVG).perMonth)] : null; }).filter(Boolean) as (string | number)[][] } },
      { p: "If you need an SUV or a truck, comparing within that category is more useful than comparing against small sedans. Even among large vehicles, the gap between the most and least efficient models can be significant." },
      { h: "What makes an EV efficient?" },
      { list: [
        "Aerodynamics: sleek, low cars slice through the air with less energy, especially at highway speed.",
        "Weight: heavier vehicles with huge batteries need more energy to move.",
        "Size and frontal area: trucks and tall SUVs push more air.",
        "Tires and wheels: larger wheels and performance tires often reduce efficiency.",
        "Drivetrain and software: some manufacturers are simply better at squeezing more miles from each kWh.",
      ] },
      { h: "Efficiency is not the same as range" },
      { p: "A long-range EV isn't necessarily efficient. Range depends on battery size as well as efficiency, so a heavy vehicle with a very large battery can have a big range but still use a lot of energy per mile. When you're thinking about charging costs, look at kWh per 100 miles, not at the range figure." },
      { h: "City vs highway" },
      { p: "Unlike gas cars, most EVs are more efficient in stop-and-go city driving than at steady highway speeds. Regenerative braking recovers energy when slowing down, and aerodynamic drag grows quickly with speed. If most of your driving is at 70+ mph, expect to use somewhat more energy than the combined EPA figure, especially in a tall SUV or truck." },
      { h: "Does efficiency really matter?" },
      { p: "It matters most if you drive a lot or pay a high electricity price. In a cheap-electricity state with short daily driving, the dollar difference between models is small. In a high-price state, or for long commutes, an efficient EV can save hundreds of dollars a year." },
      { p: "Use our comparison pages to see two specific models side by side, including the yearly difference in every state." },
    ],
    faq: [
      { q: "What is the most efficient EV in 2026?", a: `In our database of current models, the ${modelName(efficient[0])} has the lowest EPA rating at ${efficient[0].kwh100mi} kWh per 100 miles.` },
      { q: "Is a more efficient EV always cheaper to own?", a: "Not necessarily. It's cheaper to charge, but purchase price, insurance and other costs also matter." },
    ],
    sources: [SRC.epa, SRC.eia],
  },
  {
    slug: "cheapest-states-to-charge-an-ev",
    title: "The Cheapest and Most Expensive States to Charge an EV (2026)",
    description: "Home electricity prices for all 50 states and what they mean for EV charging costs, using EIA's January–September 2026 data.",
    updated: UPDATED,
    blocks: [
      { p: `Where you live is the biggest factor in what it costs to charge an electric car. In 2026, average home electricity prices ranged from about ${c(nd.centsPerKwh)} per kWh in ${nd.name} to about ${c(hi.centsPerKwh)} in ${hi.name}, according to the U.S. Energy Information Administration. The U.S. average was ${c(AVG)}.` },
      { h: "10 cheapest states to charge an EV" },
      { table: { head: ["#", "State", "¢/kWh", "Tesla Model Y per month*"], rows: cheap.map((s, i) => [i + 1, s.name, s.centsPerKwh.toFixed(2), usd(costs(modelY, s.centsPerKwh).perMonth)]) } },
      { h: "10 most expensive states to charge an EV" },
      { table: { head: ["#", "State", "¢/kWh", "Tesla Model Y per month*"], rows: pricey.map((s, i) => [i + 1, s.name, s.centsPerKwh.toFixed(2), usd(costs(modelY, s.centsPerKwh).perMonth)]) } },
      { p: `*Home charging, ${MI.toLocaleString()} miles a year, Tesla Model Y at ${modelY.kwh100mi} kWh per 100 miles.` },
      { h: "All 50 states and D.C., cheapest to most expensive" },
      { table: { head: ["State", "¢/kWh", "Model Y per month", "Model Y per year"], rows: byPrice.map((s) => { const k = costs(modelY, s.centsPerKwh); return [s.name, s.centsPerKwh.toFixed(2), usd(k.perMonth), usd(k.perYear)]; }) } },
      { h: "Why prices differ so much" },
      { list: [
        "Energy sources: states with lots of hydropower, wind or cheap natural gas tend to have lower prices.",
        "Geography: island and remote grids, like Hawaii and Alaska, often rely on more expensive fuel.",
        "Grid and delivery costs: some states have higher transmission, wildfire or infrastructure costs built into rates.",
        "Regulation and market structure vary from state to state.",
      ] },
      { h: "What it means in real money" },
      { p: `The same Tesla Model Y driven ${MI.toLocaleString()} miles a year costs about ${usd(costs(modelY, nd.centsPerKwh).perYear)} a year to charge at home in ${nd.name} and about ${usd(costs(modelY, hi.centsPerKwh).perYear)} in ${hi.name}. Even in the most expensive states, home charging usually still beats paying ${PUB}¢ per kWh at public fast chargers, and often beats gas.` },
      { h: "Regional patterns" },
      { p: `In 2026 the lowest residential prices were mostly in the Great Plains, the Mountain West and parts of the South, led by ${fmtList(cheap.slice(0, 6).map((x) => x.name))}. New England, New York, California, Alaska and Hawaii sit at the expensive end. Many other states fall within a few cents of the national average.` },
      { p: "Prices also change over time. Residential rates in many states rose noticeably between 2024 and 2026, so if you looked up your state's price a couple of years ago, it's worth checking again. We update our state data from EIA as new figures are published." },
      { h: "Your utility may differ from the average" },
      { p: "These are statewide averages across all residential customers. Your own price depends on your utility and rate plan, and many utilities offer cheaper overnight EV rates. Check your bill for your real price per kWh, and see the page for your state for the cost of every EV model." },
    ],
    faq: [
      { q: "Which state is cheapest to charge an EV?", a: `Based on EIA data for January–September 2026, ${cheap[0].name} had the lowest average residential electricity price at about ${c(cheap[0].centsPerKwh)} per kWh.` },
      { q: "Which state is most expensive to charge an EV?", a: `${pricey[0].name}, at about ${c(pricey[0].centsPerKwh)} per kWh on average in 2026.` },
    ],
    sources: [SRC.eia, SRC.epa, SRC.aaaEv],
  },
  {
    slug: "how-much-does-it-cost-to-charge-a-tesla",
    title: "How Much Does It Cost to Charge a Tesla? (Every Model, 2026)",
    description: "Home and public charging costs for the Tesla Model 3, Model Y, Model S, Model X and Cybertruck, based on EPA ratings and 2026 prices.",
    updated: UPDATED,
    blocks: [
      { p: `Charging a Tesla at home costs a fraction of what you'd pay for gas. At the 2026 U.S. average home electricity price of ${c(AVG)} per kWh, a Tesla Model 3 costs about ${usd(per100(model3.kwh100mi, AVG), 2)} per 100 miles and a Model Y about ${usd(per100(modelY.kwh100mi, AVG), 2)}.` },
      { h: "Tesla charging cost by model (home, U.S. average)" },
      { table: { head: ["Model", "kWh/100 mi", "EPA range", "Full charge", "Per month*"],
        rows: teslas.map((x) => { const k = costs(x, AVG); return [x.model, x.kwh100mi, `${x.rangeMi} mi`, usd(k.fullCharge, 2), usd(k.perMonth)]; }) } },
      { p: `*${MI.toLocaleString()} miles a year. Ratings are for the median trim; Long Range, Performance and other trims differ.` },
      { h: "Home vs Supercharger" },
      { p: `Tesla Superchargers are DC fast chargers, so they cost more than charging at home. Supercharger prices vary by location, time of day and membership, and Tesla shows the exact price in the car's navigation and app. For a rough comparison, AAA's national average for public EV charging was about ${PUB}¢ per kWh in fall 2026:` },
      { table: { head: ["Model", "Home per 100 mi", `Public ~${PUB}¢/kWh per 100 mi`], rows: teslas.map((x) => [x.model, usd(per100(x.kwh100mi, AVG), 2), usd(per100(x.kwh100mi, PUB), 2)]) } },
      { h: "Tesla charging cost in the cheapest and priciest states" },
      { table: { head: ["State", "¢/kWh", "Model 3 per month", "Model Y per month"],
        rows: [cheap[0], cheap[1], STATES.find((s) => s.name === "Texas")!, STATES.find((s) => s.name === "California")!, hi].map((s) => [s.name, s.centsPerKwh.toFixed(2), usd(costs(model3, s.centsPerKwh).perMonth), usd(costs(modelY, s.centsPerKwh).perMonth)]) } },
      { h: "Home charging options for a Tesla" },
      { list: [
        "Mobile connector on a regular 120 V outlet: the slowest option, adding only a few miles of range per hour. Fine for short daily driving.",
        "Mobile connector on a 240 V outlet: noticeably faster, if you already have a dryer-style outlet in the garage.",
        "Wall Connector or another Level 2 charger on a dedicated circuit: the fastest home option, typically enough to fully recharge overnight.",
      ] },
      { p: "Whichever option you use, the cost per kWh is the same: your home electricity rate. Faster home charging doesn't cost more per mile, it just finishes sooner." },
      { h: "Charging habits that save money and battery" },
      { p: "Tesla lets you set a charge limit in the app. For everyday driving many owners set a limit below 100% and only charge fully before long trips; check your owner's manual for the recommendation for your battery type. A car parked for long periods also uses a little energy for its own systems, especially with features like Sentry Mode turned on, which adds slightly to your monthly charging cost." },
      { h: "Ways to lower your Tesla charging cost" },
      { list: [
        "Charge at home overnight on a time-of-use or EV rate plan.",
        "Use scheduled charging in the Tesla app so charging starts when off-peak rates begin.",
        "Use Superchargers mainly for road trips, and check the in-car price for cheaper off-peak Supercharger hours.",
        "Precondition the battery while plugged in during cold weather.",
      ] },
      { p: "Pick your Tesla and your state in our calculator to see your exact monthly cost and how much you save versus gas." },
    ],
    faq: [
      { q: "How much does it cost to fully charge a Tesla Model 3?", a: `About ${usd(costs(model3, AVG).fullCharge, 2)} at the 2026 U.S. average home rate, for a full EPA range of ${model3.rangeMi} miles.` },
      { q: "How much does it cost to fully charge a Tesla Model Y?", a: `About ${usd(costs(modelY, AVG).fullCharge, 2)} at the 2026 U.S. average home rate.` },
      { q: "Is Supercharging more expensive than charging at home?", a: "Yes, typically about twice as much per kWh or more, depending on location and time of day." },
    ],
    sources: [SRC.epa, SRC.eia, SRC.aaaEv],
  },
  {
    slug: "public-ev-charging-cost",
    title: "How Much Does Public EV Charging Cost? Fast Charging Prices Explained",
    description: "What public EV charging costs in 2026, how networks charge (per kWh, per minute, memberships, idle fees) and how it compares with home charging and gas.",
    updated: UPDATED,
    blocks: [
      { p: `Public EV charging, especially DC fast charging, costs much more than charging at home. AAA's national average for public charging was about ${PUB}¢ per kWh in fall 2026, compared with a U.S. average home electricity price of ${c(AVG)} per kWh. Prices also vary a lot by state, network and time of day.` },
      { h: "Public charging vs home charging vs gas" },
      { table: { head: ["Option", "Tesla Model Y per 100 mi", "Per year (12,000 mi)"], rows: [
        [`Home, ${c(AVG)}/kWh`, usd(per100(modelY.kwh100mi, AVG), 2), usd(yearCost(modelY.kwh100mi, AVG))],
        [`Public fast charging, ~${PUB}¢/kWh`, usd(per100(modelY.kwh100mi, PUB), 2), usd(yearCost(modelY.kwh100mi, PUB))],
        [`Gas car, ${DEFAULT_GAS_MPG} MPG at $${DEFAULT_GAS_PRICE.toFixed(2)}`, usd(gas100, 2), usd(gasYear)],
      ] } },
      { h: "How charging networks set prices" },
      { list: [
        "Per kWh: you pay for the energy delivered. This is the easiest to compare with home charging.",
        "Per minute: you pay for time plugged in, sometimes in tiers based on the car's charging speed. Cars that charge slowly can end up paying more.",
        "Session or connection fees: a flat fee added to each charge on some networks.",
        "Idle fees: extra charges if you stay plugged in after the car is done charging.",
        "Memberships: a monthly fee in exchange for a lower price per kWh, which can pay off if you fast charge often.",
        "Time-of-day pricing: some stations are cheaper at off-peak times.",
      ] },
      { h: "Example: a long road trip" },
      { p: (() => { const miles = 1300; const kwh = (modelY.kwh100mi / 100) * miles; return `A drive of about ${miles.toLocaleString()} miles, roughly New York to Miami, uses about ${Math.round(kwh)} kWh in a Tesla Model Y. If all of it came from fast chargers at ~${PUB}¢/kWh, that would cost about ${usd(kwh * PUB / 100)}. Leaving home with a full battery charged at ${c(AVG)}/kWh covers the first few hundred miles at home prices and lowers the total. The same trip in a 28 MPG gas car would cost about ${usd(miles / DEFAULT_GAS_MPG * DEFAULT_GAS_PRICE)} at $${DEFAULT_GAS_PRICE.toFixed(2)} a gallon.`; })() },
      { h: "Per-minute pricing: an example" },
      { p: "Suppose a station charges a flat price per minute. A car that can accept high power might add 150 miles in 20 minutes, while a car with a slower charging curve might need 40 minutes for the same miles and pay twice as much. That's why per-kWh pricing is usually easier to compare, and why your car's charging speed matters on per-minute networks." },
      { h: "Level 2 public chargers" },
      { p: "Not all public charging is expensive. Level 2 chargers at workplaces, shopping centers, hotels and parking garages are often cheaper than DC fast chargers, and some are free for customers or employees. They are slower, so they work best when you're parked for a few hours anyway." },
      { h: "How to pay less on the road" },
      { list: [
        "Start road trips with a full battery charged at home.",
        "Charge to around 80% on fast chargers; the last 20% is slower and can cost more on per-minute pricing.",
        "Compare prices in the network's app before you plug in.",
        "Consider a membership if you fast charge several times a month.",
        "Use free or cheap Level 2 chargers at destinations when you'll be parked for a while.",
      ] },
      { h: "Is an EV still worth it without home charging?" },
      { p: "If you can only charge in public, the fuel savings of an EV shrink a lot, and for less efficient EVs they can disappear. It can still make sense if you have cheap or free workplace charging, but run the numbers with your local prices first. Our road trip calculator lets you set the fast charging price to match your area." },
    ],
    faq: [
      { q: "How much does it cost to charge at a public fast charger?", a: `About ${PUB}¢ per kWh on average in the U.S. (AAA, fall 2026). Adding 200 miles to a typical EV costs roughly ${usd(per100(avgEff, PUB) * 2)}.` },
      { q: "Why do some chargers charge by the minute?", a: "Some states and networks price by time instead of energy. In that case, a car that charges slowly can pay more for the same amount of energy." },
    ],
    sources: [SRC.aaaEv, SRC.eia, SRC.epa, SRC.aaaGas],
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const wordCount = (g: Guide) => {
  const t: string[] = [];
  g.blocks.forEach((b) => { if ("p" in b) t.push(b.p); if ("h" in b) t.push(b.h); if ("list" in b) t.push(...b.list); if ("table" in b) t.push(...b.table.rows.flat().map(String)); });
  g.faq.forEach((f) => t.push(f.q, f.a));
  return t.join(" ").split(/\s+/).length;
};
