import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { ToolCard } from "@/components/cards";
import { JsonLd } from "@/components/JsonLd";
import { getGuide, GUIDES } from "@/lib/guides";
import { articleGraph } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/meta";
import { toolsBySlugs } from "@/lib/tools";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return buildMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    ogType: "article",
  });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
    { name: guide.h1 },
  ];
  const related = toolsBySlugs(guide.relatedTools);

  return (
    <>
      <JsonLd data={articleGraph(guide, crumbs)} />
      <Breadcrumbs crumbs={crumbs} selfPath={`/guides/${guide.slug}`} />
      <article>
        <section className="hero container">
          <span className="eyebrow">{guide.cardLabel}</span>
          <h1>{guide.h1}</h1>
          <p className="intro">{guide.description}</p>
          <p className="workbench-note">{guide.readingTime}</p>
        </section>

        {guide.sections.map((section) => (
          <section className="section container editorial" key={section.h2} style={{ paddingTop: 40 }}>
            <h2>{section.h2}</h2>
            {section.paragraphs.map((p) => (
              <p key={p.slice(0, 32)}>{p}</p>
            ))}
            {section.bullets ? (
              <ul>
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <section className="section container">
          <span className="eyebrow">Put the guide into practice</span>
          <h2>Related SavePop tools</h2>
          <div className="card-grid">
            {related.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>
      </article>
    </>
  );
}
