import type { Guide } from "./guides";
import { OG_CARD, OG_IMAGE, SITE_NAME, abs } from "./site";
import type { Tool } from "./types";
import type { Crumb } from "@/components/Breadcrumbs";
import { breadcrumbJsonLd } from "@/components/Breadcrumbs";

/** Tool-page @graph: WebApplication + HowTo + FAQPage + BreadcrumbList (spec §5.1). */
export function toolGraph(tool: Tool, crumbs: Crumb[]) {
  const path = `/tools/${tool.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.name,
        url: abs(path),
        description: tool.description,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires a modern web browser with JavaScript enabled",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "HowTo",
        name: `How to use ${tool.name}`,
        description: tool.intro,
        step: tool.steps.map((s, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: s.title,
          text: s.text,
        })),
      },
      faqPage(tool.faqs),
      breadcrumbJsonLd(crumbs, path),
    ],
  };
}

export function faqPage(faqs: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function websiteAndOrg() {
  return [
    {
      "@type": "WebSite",
      name: SITE_NAME,
      url: abs("/"),
    },
    {
      "@type": "Organization",
      name: SITE_NAME,
      url: abs("/"),
      logo: OG_IMAGE,
    },
  ];
}

export function articleGraph(guide: Guide, crumbs: Crumb[]) {
  const path = `/guides/${guide.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.h1,
        description: guide.description,
        mainEntityOfPage: abs(path),
        image: OG_CARD,
        dateModified: guide.dateModified,
        author: { "@type": "Organization", name: SITE_NAME, url: abs("/") },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          logo: { "@type": "ImageObject", url: OG_IMAGE },
        },
      },
      breadcrumbJsonLd(crumbs, path),
    ],
  };
}
