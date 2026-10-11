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
