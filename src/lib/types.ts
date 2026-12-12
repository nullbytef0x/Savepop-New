export type DownloadMode = "auto" | "audio" | "mute";

export type ToolCategory = "video" | "audio";

export interface ToolStep {
  title: string;
  text: string;
}

export interface ToolFeature {
  title: string;
  text: string;
}

export interface ToolEditorial {
  h2: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ToolFaq {
  q: string;
  a: string;
}

export interface Tool {
  slug: string;
  /** Proper name, used in H1-adjacent contexts, HowTo & WebApplication JSON-LD. */
  name: string;
  /** Short card name used on the homepage / tools index. */
  cardName: string;
  /** Card eyebrow line ("YouTube video tool", …). */
  cardLine: string;
  /** Formats line shown on small cards. */
  cardFormats: string;
  category: ToolCategory;
  icon: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  chips: string[];
  formatsBadge: string;
  workbenchLead: string;
  placeholder: string;
  presetMode: DownloadMode;
  videoOnly?: boolean;
  steps: [ToolStep, ToolStep, ToolStep];
  features: [ToolFeature, ToolFeature, ToolFeature];
  /** Two or more editorial sections. */
  editorials: ToolEditorial[];
  /** Three or more FAQs (rendered on the page and in FAQPage JSON-LD). */
  faqs: ToolFaq[];
  /** ISO date of the last meaningful content change (sitemap lastmod). */
  updated?: string;
  /** Playlist tool renders a different workbench. */
  playlist?: boolean;
}
