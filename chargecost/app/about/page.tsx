import type { Metadata } from "next";
import { PRICE_SOURCE, PUBLIC_DC_PRICE, DEFAULT_GAS_PRICE, DEFAULT_GAS_MPG, DEFAULT_MILES_PER_YEAR, MODELS } from "@/lib/data";

export const metadata: Metadata = { title: "About & Methodology", alternates: { canonical: "/about" } };

export default function About() {
  return (
    <div className="prose">
      <h1>About ChargeCost &amp; how we calculate</h1>
      <p>ChargeCost is an independent website, not affiliated with any automaker. It is a free tool that answers one question: how much does it really cost to charge an electric car? We cover {MODELS.length} EV models sold in the U.S. across all 50 states and Washington, D.C.</p>
      <h2>Data sources</h2>
      <p><b>Vehicle efficiency:</b> U.S. Environmental Protection Agency (EPA) fuel economy data from fueleconomy.gov. We use the combined rating in kWh per 100 miles for the latest model year. When a model has several trims, we show the median trim and the range across trims.</p>
      <p><b>Electricity prices:</b> {PRICE_SOURCE}.</p>
      <p><b>Gas comparison:</b> AAA national average for regular gasoline (${DEFAULT_GAS_PRICE.toFixed(2)}/gallon, November 2026) and a {DEFAULT_GAS_MPG} MPG gas car. Public fast charging uses AAA&apos;s reported national average of about {Math.round(PUBLIC_DC_PRICE * 100)}¢/kWh.</p>
      <h2>Formulas</h2>
      <p>Cost per mile = (kWh per 100 miles ÷ 100) × electricity price.<br />
        Monthly cost = cost per mile × {DEFAULT_MILES_PER_YEAR.toLocaleString()} miles ÷ 12.<br />
        Full charge = EPA range × kWh per mile × electricity price (charging from empty to full at home).</p>
      <h2>Limitations</h2>
      <p>These are estimates. Your real cost depends on your utility&apos;s rate plan (time-of-use plans can be much cheaper overnight), driving style, weather and tire size. Always check your own electricity bill for the exact rate.</p>
    </div>
  );
}
