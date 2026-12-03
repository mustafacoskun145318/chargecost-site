import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GUIDES, getGuide } from "@/lib/guides";

export const dynamicParams = false;
export function generateStaticParams() { return GUIDES.map((g) => ({ slug: g.slug })); }
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = getGuide((await params).slug); if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: `/guides/${g.slug}` } };
}

export default async function GuidePage({ params }: P) {
  const g = getGuide((await params).slug); if (!g) notFound();
  const more = GUIDES.filter((x) => x.slug !== g.slug).slice(0, 4);
  return (
    <article className="prose">
      <div className="crumbs"><Link href="/">Home</Link> / <Link href="/guides">Guides</Link></div>
      <h1>{g.title}</h1>
      <p className="lead">{g.description}</p>
      {g.sections.map((s, i) => <section key={i}>{s.h && <h2>{s.h}</h2>}{s.p.map((t, j) => <p key={j}>{t}</p>)}</section>)}
      <p><Link href="/">Try the EV charging cost calculator →</Link></p>
      <h2>More guides</h2>
      <div className="chips">{more.map((x) => <Link key={x.slug} href={`/guides/${x.slug}`}>{x.title}</Link>)}</div>
    </article>
  );
}
