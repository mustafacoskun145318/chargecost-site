// Guide articles. Each section: optional heading + paragraphs.
// Keep numbers either computed from our data (see lib/data) or clearly hedged.
import { CURRENT, STATES, NATIONAL_AVG_CENTS, PRICE_YEAR, PUBLIC_DC_PRICE, DEFAULT_GAS_PRICE, DEFAULT_GAS_MPG,
  DEFAULT_MILES_PER_YEAR, costs, gasPerYear, usd, modelName } from "@/lib/data";

export type Guide = { slug: string; title: string; description: string; sections: { h?: string; p: string[] }[] };

const typical = CURRENT.find((m) => m.slug === "tesla-model-y")!;
const t = costs(typical, NATIONAL_AVG_CENTS);
const byPrice = [...STATES].sort((a, b) => a.centsPerKwh - b.centsPerKwh);
const cheap = byPrice.slice(0, 5), pricey = byPrice.slice(-5).reverse();
const avgEff = Math.round((CURRENT.reduce((a, m) => a + m.kwh100mi, 0) / CURRENT.length) * 10) / 10;
const avgPer100 = (avgEff * NATIONAL_AVG_CENTS) / 100;
const gas100 = (100 / DEFAULT_GAS_MPG) * DEFAULT_GAS_PRICE;
const gasYear = gasPerYear();
const evYear = (avgEff / 100) * (NATIONAL_AVG_CENTS / 100) * DEFAULT_MILES_PER_YEAR;
const efficient = [...CURRENT].sort((a, b) => a.kwh100mi - b.kwh100mi).slice(0, 5);
const list = (xs: string[]) => xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1];

export const GUIDES: Guide[] = [
  {
    slug: "how-much-does-it-cost-to-charge-an-electric-car",
    title: "How Much Does It Cost to Charge an Electric Car?",
    description: `Charging an EV at home costs about ${usd(avgPer100, 2)} per 100 miles on average in the U.S. Here's how the math works and what changes it.`,
    sections: [
      { p: [
        `The short answer: charging a typical electric car at home in the U.S. costs roughly ${usd(avgPer100, 2)} per 100 miles. That figure combines the average efficiency of current EVs (${avgEff} kWh per 100 miles, EPA) with the average residential electricity price across all states (${NATIONAL_AVG_CENTS}¢ per kWh, ${PRICE_YEAR}).`,
        `For a popular model like the ${modelName(typical)}, that works out to about ${usd(t.fullCharge, 2)} for a full charge and ${usd(t.perMonth)} a month if you drive ${DEFAULT_MILES_PER_YEAR.toLocaleString()} miles a year.`,
      ]},
      { h: "The three things that decide your cost", p: [
        "1. Your electricity price. This varies more than anything else. Home electricity in the cheapest states costs less than half of what it costs in the most expensive ones.",
        "2. Your car's efficiency. EPA ratings range from under 30 kWh per 100 miles for efficient sedans to well over 45 kWh for large trucks and performance SUVs.",
        "3. Where you charge. Public DC fast chargers usually cost far more per kWh than home electricity. AAA has reported an average of about " + Math.round(PUBLIC_DC_PRICE * 100) + "¢ per kWh at public chargers.",
      ]},
      { h: "Cheapest and most expensive states", p: [
        `The cheapest states for home charging in our data are ${list(cheap.map((s) => s.name))}. The most expensive are ${list(pricey.map((s) => s.name))}.`,
        "Use the calculator on our homepage with your own electricity rate for the most accurate number. You can find your rate per kWh on your electricity bill.",
      ]},
    ],
  },
  {
    slug: "ev-vs-gas-cost",
    title: "Electric Car vs Gas Car: Which Is Cheaper to Fuel?",
    description: "A side-by-side look at what it costs to drive 100 miles on electricity versus gasoline in the U.S.",
    sections: [
      { p: [
        `At average prices, driving 100 miles costs about ${usd(avgPer100, 2)} in a typical EV charged at home versus about ${usd(gas100, 2)} in a ${DEFAULT_GAS_MPG} MPG gas car with gas at $${DEFAULT_GAS_PRICE.toFixed(2)} a gallon (AAA national average, November 2026).`,
        `Over ${DEFAULT_MILES_PER_YEAR.toLocaleString()} miles a year, that's roughly ${usd(evYear)} for electricity versus ${usd(gasYear)} for gas, a difference of about ${usd(gasYear - evYear)}.`,
      ]},
      { h: "When an EV saves the most", p: [
        "You charge mostly at home, your utility offers a cheaper overnight or EV rate, you drive a lot of miles, and gas prices in your area are high.",
      ]},
      { h: "When the gap shrinks", p: [
        "If you rely on public fast charging most of the time, or you live in a state with very high electricity prices, the fuel savings can get small. Compared with a very efficient hybrid, the difference is also smaller.",
        "Fuel is only one part of ownership cost. Purchase price, insurance, maintenance and resale value also matter.",
      ]},
    ],
  },
  {
    slug: "level-1-vs-level-2-vs-dc-fast-charging",
    title: "Level 1 vs Level 2 vs DC Fast Charging Explained",
    description: "The three ways to charge an electric car, how fast each one is, and which one you actually need.",
    sections: [
      { h: "Level 1: a regular wall outlet", p: [
        "Level 1 uses a standard 120-volt household outlet and the cable that often comes with the car. It's slow, typically adding only a few miles of range per hour, but it can be enough if you drive short distances and can plug in overnight every night.",
      ]},
      { h: "Level 2: the home charging standard", p: [
        "Level 2 uses a 240-volt circuit, like the one a clothes dryer uses. Most home chargers and many workplace and parking-garage chargers are Level 2. They can usually fill a typical EV overnight.",
        "For most owners with a driveway or garage, Level 2 at home is the most convenient and cheapest way to charge.",
      ]},
      { h: "DC fast charging: for road trips", p: [
        "DC fast chargers are found along highways and at charging networks. They can add a large amount of range in well under an hour, but they cost much more per kWh than charging at home.",
        `In our cost estimates, public fast charging is priced at about ${Math.round(PUBLIC_DC_PRICE * 100)}¢ per kWh, the national average reported by AAA.`,
      ]},
    ],
  },
  {
    slug: "cheapest-time-to-charge-your-ev",
    title: "What Is the Cheapest Time to Charge Your EV?",
    description: "Time-of-use electricity plans can cut your charging cost. Here's how they work.",
    sections: [
      { p: [
        "Many utilities offer time-of-use (TOU) plans, where electricity costs less at night and more in the late afternoon and evening when demand peaks. Some also offer special EV rates.",
        "Because most EVs sit parked overnight, scheduling charging for off-peak hours is one of the easiest ways to save. Most cars and home chargers let you set a charging schedule in their app.",
      ]},
      { h: "How to check your options", p: [
        "Look up your utility's residential rate plans and compare the off-peak price per kWh with your current rate. Then enter that off-peak price in our calculator to see the difference.",
        "TOU plans can raise costs for other appliances during peak hours, so look at your whole household usage before switching.",
      ]},
    ],
  },
  {
    slug: "home-ev-charger-installation",
    title: "Installing a Home EV Charger: What to Know",
    description: "What a Level 2 home charger installation involves and what drives the cost.",
    sections: [
      { p: [
        "A Level 2 home charger needs a dedicated 240-volt circuit. If your electrical panel has spare capacity and the charger goes close to the panel, installation is usually straightforward.",
      ]},
      { h: "What affects the price", p: [
        "The charger itself, the distance between your panel and your parking spot, whether your panel needs an upgrade, local permit fees and electrician rates all add up. Total costs vary widely from home to home, so get quotes from licensed electricians.",
        "Check for rebates. Many utilities and some states offer incentives for home chargers or for installing them.",
      ]},
      { h: "Do you need one?", p: [
        "If you drive short daily distances, a Level 1 outlet might be enough. If you drive more or want a full battery every morning, Level 2 is worth it.",
      ]},
    ],
  },
  {
    slug: "how-to-calculate-ev-charging-cost",
    title: "How to Calculate Your EV Charging Cost (Simple Formula)",
    description: "The simple formula to work out what charging your electric car costs per mile, per month and per year.",
    sections: [
      { h: "The formula", p: [
        "Cost per mile = (kWh per 100 miles ÷ 100) × your electricity price per kWh.",
        "Monthly cost = cost per mile × miles you drive per month.",
      ]},
      { h: "Example", p: [
        `The ${modelName(typical)} uses ${typical.kwh100mi} kWh per 100 miles. At ${NATIONAL_AVG_CENTS}¢ per kWh, that's ${(t.perMile * 100).toFixed(1)}¢ per mile. Driving 1,000 miles a month costs about ${usd(t.perMile * 1000)}.`,
      ]},
      { h: "Where to find the numbers", p: [
        "Your car's efficiency is on the EPA window sticker and at fueleconomy.gov. Your electricity price is on your utility bill: divide the energy charges by the kWh used for an all-in rate.",
      ]},
    ],
  },
  {
    slug: "cold-weather-ev-range-and-charging-cost",
    title: "Does Cold Weather Make EVs More Expensive to Charge?",
    description: "Why winter reduces EV range and increases charging cost, and how to limit the effect.",
    sections: [
      { p: [
        "Yes. In cold weather, batteries are less efficient and the car uses energy to heat the cabin and the battery itself. That means more kWh per mile, so the same trip costs more.",
        "How much depends on the temperature, the car, whether it has a heat pump, and how you drive. Short trips in freezing weather are hit the hardest.",
      ]},
      { h: "How to reduce it", p: [
        "Precondition the car while it's still plugged in, use seat and steering-wheel heaters instead of heating the whole cabin, and park in a garage when you can.",
      ]},
    ],
  },
  {
    slug: "most-efficient-electric-cars",
    title: "The Most Efficient Electric Cars (Cheapest to Charge)",
    description: "The EVs that use the least electricity per mile, based on EPA ratings.",
    sections: [
      { p: [
        `Based on EPA ratings, the most efficient current EVs in our data are ${list(efficient.map((m) => `the ${modelName(m)} (${m.kwh100mi} kWh/100 mi)`))}.`,
        "Efficiency matters most if you drive a lot or pay a high electricity price. Smaller, more aerodynamic cars usually use less energy than large SUVs and trucks.",
        "Compare any two models on our comparison pages to see the yearly cost difference.",
      ]},
    ],
  },
];
export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
