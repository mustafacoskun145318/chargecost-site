import type { MetadataRoute } from "next";
export const dynamic = "force-static";
import { MODELS, STATES, SITE_URL, PAIRS, TRIPS, EU_MODELS } from "@/lib/data";
import { GUIDES } from "@/lib/guides";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string, priority = 0.5) => ({ url: `${SITE_URL}${p}`, priority });
  return [
    u("/", 1), u("/us/models", 0.8), u("/us/states", 0.8), u("/compare", 0.7), u("/road-trip", 0.7), u("/guides", 0.7), u("/uk", 0.8),
    ...STATES.map((s) => u(`/us/states/${s.slug}`, 0.7)),
    ...MODELS.map((m) => u(`/us/${m.slug}`, 0.8)),
    ...MODELS.flatMap((m) => STATES.map((s) => u(`/us/${m.slug}/${s.slug}`))),
    ...PAIRS.map((p) => u(`/compare/${p.slug}`)),
    ...TRIPS.map((t) => u(`/road-trip/${t.slug}`, 0.6)),
    ...GUIDES.map((g) => u(`/guides/${g.slug}`, 0.7)),
    ...EU_MODELS.map((m) => u(`/uk/${m.slug}`, 0.6)),
    u("/about", 0.3),
  ];
}
