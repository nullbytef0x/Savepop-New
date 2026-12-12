export const SITE_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "https://savepop.online";

export const SITE_NAME = "SavePop";
export const SITE_TAGLINE = "save what you love";
export const SITE_DESCRIPTION =
  "A fast, private and ad-free media downloader for public videos, audio and photos.";
export const FOOTER_TAGLINE =
  "Public media downloads with clear choices, no ads and no account.";
export const NOT_AFFILIATED =
  "SavePop is not affiliated with the platforms it supports.";
export const PERMISSION_LINE =
  "Only download content you have permission to save.";

export const OG_IMAGE = `${SITE_ORIGIN}/icons/savepop-512.png`;

/** 1200x630 social preview card (source: scripts/og-card.html). */
export const OG_CARD = `${SITE_ORIGIN}/og/savepop-og.png`;

/** Content dates for sitemap lastmod (ISO). Bump when a page's copy changes. */
export const SITE_RELEASED = "2026-12-09";
export const CONTENT_UPDATED: Record<string, string> = {
  "/tools": "2026-12-13",
  "/tools/video-downloaders": "2026-12-13",
};

export function abs(path: string): string {
  return `${SITE_ORIGIN}${path}`;
}

/** Robots meta for indexable pages (spec §4.5). */
export const ROBOTS_INDEX = {
  index: true,
  follow: true,
  "max-image-preview": "large",
  "max-snippet": -1,
  "max-video-preview": -1,
} as const;
