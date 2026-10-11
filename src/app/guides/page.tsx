import type { Metadata } from "next";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { GuideCard } from "@/components/cards";
import { GUIDES } from "@/lib/guides";
import { buildMetadata } from "@/lib/meta";

export const dynamic = "force-static";

export const metadata: Metadata = buildMetadata({
  title: "Video Download Guides & Troubleshooting | SavePop",
  description:
    "Understand which links work, how format choices affect the result, and what to check when a public video cannot be processed.",
  path: "/guides",
});

const crumbs: Crumb[] = [{ name: "Home", path: "/" }, { name: "Guides" }];

export default function GuidesIndexPage() {
  return (
    <>
      <Breadcrumbs crumbs={crumbs} selfPath="/guides" withJsonLd />
      <section className="hero container">
        <span className="eyebrow">Download guides</span>
        <h1>Helpful download guides</h1>
        <p className="intro">
          Understand which links work, how format choices affect the result, and what to check
          when a public video cannot be processed.
        </p>
      </section>
      <section className="section container" style={{ paddingTop: 32 }}>
        <div className="card-grid">
          {GUIDES.map((guide, i) => (
            <GuideCard key={guide.slug} guide={guide} num={i + 1} />
          ))}
        </div>
      </section>
    </>
  );
}
