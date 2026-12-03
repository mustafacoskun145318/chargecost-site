import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <div className="prose">
      <h1>Privacy Policy</h1>
      <p>Last updated: December 2026</p>
      <p>ChargeCost does not ask you to create an account and does not collect personal information through the calculator. Everything you type into the calculator stays in your browser.</p>
      <h2>Advertising</h2>
      <p>We use Google AdSense to show ads. Google and its partners use cookies to serve ads based on your prior visits to this and other websites. You can opt out of personalized advertising in <a href="https://www.google.com/settings/ads" rel="nofollow">Google Ads Settings</a>. Learn more about <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow">how Google uses information from sites that use its services</a>.</p>
      <h2>Analytics and logs</h2>
      <p>Our hosting provider may keep standard server logs (such as IP address and browser type) for security and performance.</p>
      <h2>Contact</h2>
      <p>Questions about this policy? See our contact page.</p>
    </div>
  );
}
