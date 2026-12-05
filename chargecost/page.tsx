import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GUIDES, getGuide, type Block } from "@/lib/guides";
import { SITE_URL } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return GUIDES.map((g) => ({ slug: g.slug })); }
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = getGuide((await params).slug); if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: `/guides/${g.slug}` }, openGraph: { title: g.title, description: g.description, type: "article" } };
}

const isNum = (x: unknown) => typeof x === "number" || (typeof x === "string" && /^[$\d.,%¢ ]+(\/mo)?$|^\d[\d.,]* (mi|kWh)/.test(x));

function Render({ b }: { b: Block }) {
  if ("h" in b) return <h2>{b.h}</h2>;
  if ("p" in b) return <p>{b.p}</p>;
  if ("list" in b) return <ul className="guide-list">{b.list.map((x, i) => <li key={i}>{x}</li>)}</ul>;
  return (
    <div className="table-wrap"><table>
      <thead><tr>{b.table.head.map((h, i) => <th key={i} className={isNum(b.table.rows[0]?.[i]) ? "num" : ""}>{h}</th>)}</tr></thead>
      <tbody>{b.table.rows.map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j} className={isNum(x) ? "num" : ""}>{x}</td>)}</tr>)}</tbody>
    </table></div>
  );
}

export default async function GuidePage({ params }: P) {
  const g = getGuide((await params).slug); if (!g) notFound();
  const more = GUIDES.filter((x) => x.slug !== g.slug).slice(0, 6);
  const ld = [
    { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description,
      dateModified: "2026-12-05", author: { "@type": "Organization", name: "ChargeCost" }, publisher: { "@type": "Organization", name: "ChargeCost" },
      mainEntityOfPage: `${SITE_URL}/guides/${g.slug}` },
    { "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: g.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <article className="prose guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="crumbs"><Link href="/">Home</Link> / <Link href="/guides">Guides</Link></div>
      <h1>{g.title}</h1>
      <p className="lead">{g.description}</p>
      <p className="note">Updated {g.updated} · By the ChargeCost team</p>
      {g.blocks.map((b, i) => <Render key={i} b={b} />)}

      <div className="card cta-card">
        <h3 style={{ marginTop: 0 }}>Calculate your own cost</h3>
        <p style={{ margin: "0 0 12px" }}>Pick your car and state to see your monthly charging cost and savings versus gas.</p>
        <Link href="/" className="btn">Open the calculator</Link>
      </div>

      {g.faq.length > 0 && (<><h2>Frequently asked questions</h2>
        {g.faq.map((f, i) => <div key={i} className="faq"><h3>{f.q}</h3><p>{f.a}</p></div>)}</>)}

      <h2>Sources</h2>
      <ul className="guide-list sources">{g.sources.map((s) => <li key={s.url}><a href={s.url} rel="nofollow noopener" target="_blank">{s.name}</a></li>)}</ul>
      <p className="note">Estimates are for information only. Your actual cost depends on your utility rate plan, driving, weather and vehicle trim.</p>

      <h2>More guides</h2>
      <div className="chips">{more.map((x) => <Link key={x.slug} href={`/guides/${x.slug}`}>{x.title}</Link>)}</div>
    </article>
  );
}
