import type { Metadata } from "next";
import { OG_CARD, SITE_NAME, abs } from "./site";

export function buildMetadata({
  title,
  description,
  path,
  ogType = "website",
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  ogType?: "website" | "article";
  noindex?: boolean;
}): Metadata {
  const url = abs(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
    openGraph: {
      siteName: SITE_NAME,
      type: ogType,
      title,
      description,
      url,
      images: [{ url: OG_CARD, width: 1200, height: 630, alt: "SavePop media downloader" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_CARD],
    },
  };
}
