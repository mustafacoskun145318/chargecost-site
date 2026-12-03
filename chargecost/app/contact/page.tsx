import type { Metadata } from "next";
export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };
const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "mustafacoskun145318@gmail.com";

export default function Contact() {
  return (
    <div className="prose">
      <h1>Contact</h1>
      <p>Found a mistake, a missing car, or have a suggestion? Email us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. We usually reply within a few days.</p>
    </div>
  );
}
