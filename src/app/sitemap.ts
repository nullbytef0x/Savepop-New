import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";
import { abs } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export const dynamic = "force-static";

/** All 37 indexable URLs (spec §3.1). */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const staticPaths = [
    "/",
    "/tools",
    "/tools/video-downloaders",
    "/tools/audio-downloaders",
    "/guides",
    "/remux",
    "/about/general",
    "/about/privacy",
    "/about/terms",
  ];
  return [
    ...staticPaths.map((p) => ({ url: abs(p), lastModified })),
    ...TOOLS.map((t) => ({ url: abs(`/tools/${t.slug}`), lastModified })),
    ...GUIDES.map((g) => ({ url: abs(`/guides/${g.slug}`), lastModified })),
  ];
}
