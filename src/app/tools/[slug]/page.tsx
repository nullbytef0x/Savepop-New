import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { IconCheck } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PlaylistWorkbench } from "@/components/PlaylistWorkbench";
import { QueueButton } from "@/components/QueueButton";
import { Workbench } from "@/components/Workbench";
import { toolGraph } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/meta";
import { getTool, TOOLS } from "@/lib/tools";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `/tools/${tool.slug}`,
  });
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const categoryCrumb =
    tool.category === "audio"
      ? { name: "Audio downloaders", path: "/tools/audio-downloaders" }
      : { name: "Video downloaders", path: "/tools/video-downloaders" };
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Tools", path: "/tools" },
    categoryCrumb,
    { name: tool.name },
  ];

  return (
    <>
      <JsonLd data={toolGraph(tool, crumbs)} />
      <Breadcrumbs crumbs={crumbs} selfPath={`/tools/${tool.slug}`} />
      <QueueButton />

      {/* Hero */}
      <section className="hero container">
        <span className="eyebrow">{tool.eyebrow}</span>
        <h1>{tool.h1}</h1>
        <p className="intro">{tool.intro}</p>
        <div className="chip-row" aria-label="Supported links">
          {tool.chips.map((chip) => (
            <span className="chip" key={chip}>
              <IconCheck />
              {chip}
            </span>
          ))}
        </div>

        {/* Download workbench */}
        <div className="workbench" id="download">
          <h2>Paste your link to download</h2>
          <p className="workbench-lead">{tool.workbenchLead}</p>
          <p className="formats-badge" style={{ display: "inline-block", marginBottom: 16 }}>
            {tool.formatsBadge}
          </p>
          {tool.playlist ? (
            <PlaylistWorkbench placeholder={tool.placeholder} />
          ) : (
            <Workbench
              placeholder={tool.placeholder}
              presetMode={tool.presetMode}
              videoOnly={tool.videoOnly}
              mp3Override={tool.slug === "youtube-to-mp3"}
            />
          )}
        </div>
      </section>

      {/* Steps */}
      <section className="section container">
        <span className="eyebrow">Three clear steps</span>
        <h2>How to use {tool.name}</h2>
        <p className="section-sub">No extension or new account is required.</p>
        <div className="card-grid">
          {tool.steps.map((step, i) => (
            <div className="step-card" key={step.title}>
              <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="section container">
        <span className="eyebrow">Designed for the job</span>
        <h2>Useful controls, clear expectations</h2>
        <div className="card-grid">
          {tool.features.map((feature) => (
            <div className="feature-card" key={feature.title}>
              <span className="check" aria-hidden="true">
                <IconCheck />
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial */}
      {tool.editorials.map((ed) => (
        <section className="section container editorial" key={ed.h2}>
          <h2>{ed.h2}</h2>
          {ed.paragraphs.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          {ed.bullets ? (
            <ul>
              {ed.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      {/* FAQ */}
      <section className="section container">
        <span className="eyebrow">Answers before you start</span>
        <h2>Frequently asked questions</h2>
        <div className="faq-list">
          {tool.faqs.map((f) => (
            <details className="faq" key={f.q}>
              <summary>{f.q}</summary>
              <p className="faq-answer">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
