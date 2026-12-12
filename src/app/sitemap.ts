import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";
import { CONTENT_UPDATED, SITE_RELEASED, abs } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export const dynamic = "force-static";

/**
 * All indexable URLs (spec §3.1 plus later tool pages). lastmod is the date a
 * page's content last changed, not the build time, so search engines can tell
 * which pages are worth recrawling.
 */
export default function sitemap(): MetadataRoute.Sitemap {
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
    ...staticPaths.map((p) => ({
      url: abs(p),
      lastModified: CONTENT_UPDATED[p] ?? SITE_RELEASED,
    })),
    ...TOOLS.map((t) => ({
      url: abs(`/tools/${t.slug}`),
      lastModified: t.updated ?? SITE_RELEASED,
    })),
    ...GUIDES.map((g) => ({ url: abs(`/guides/${g.slug}`), lastModified: g.dateModified })),
  ];
}
