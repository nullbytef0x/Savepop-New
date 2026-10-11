import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

export const dynamic = "force-static";

/** Reproduces the legacy robots.txt exactly (spec §3.3). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api", "/version.json"],
      },
    ],
    sitemap: abs("/sitemap.xml"),
  };
}
