import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "mustafacoskun145318@gmail.com";

export default function Privacy() {
  return (
    <div className="prose">
      <h1>Privacy Policy</h1>
      <p>Last updated: December 2026</p>

      <h2>Who runs this website</h2>
      <p>ChargeCost (chargecostcalc.com) is run by Mustafa Coşkun, an individual based in Turkey, who is the data controller for this website. You can reach us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>

      <h2>What we collect</h2>
      <p>ChargeCost does not ask you to create an account and does not collect personal information through the calculator. Everything you type into the calculator stays in your browser.</p>

      <h2>Advertising and cookies</h2>
      <p>We use Google AdSense to show ads. Google and its partners may use cookies and similar technologies to serve and measure ads, including ads based on your prior visits to this and other websites. Visitors in the UK, the European Economic Area and Switzerland are asked for consent before personalised ads are shown, and can change their choice at any time using the privacy and cookie settings link on the page. U.S. visitors in states with privacy laws can opt out of the sale or sharing of their personal information through the same settings.</p>
      <p>You can also opt out of personalised advertising in <a href="https://www.google.com/settings/ads" rel="nofollow">Google Ads Settings</a>. Learn more about <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow">how Google uses information from sites that use its services</a>.</p>

      <h2>Analytics and logs</h2>
      <p>We use Cloudflare Web Analytics, which does not use cookies, to count visits. Our hosting provider (Cloudflare) may keep standard server logs, such as IP address and browser type, for security and performance.</p>

      <h2>Your rights</h2>
      <p>Depending on where you live, you may have the right to access, correct or delete personal data about you, to object to or restrict its use, and to complain to your local data protection authority (in the UK, the Information Commissioner&apos;s Office). To make a request, email us at the address above.</p>

      <h2>Contact</h2>
      <p>Questions about this policy? Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or see our <Link href="/contact">contact page</Link>.</p>
    </div>
  );
}
