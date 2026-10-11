import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { ToolCard } from "@/components/cards";
import { buildMetadata } from "@/lib/meta";
import { toolsBySlugs, VIDEO_INDEX_ORDER } from "@/lib/tools";

export const dynamic = "force-static";

export const metadata: Metadata = buildMetadata({
  title: "Free Online Video Downloaders by Platform | SavePop",
  description:
    "Choose a focused downloader for YouTube, Facebook, Instagram, TikTok, X, Reddit, Vimeo and other supported public video platforms.",
  path: "/tools/video-downloaders",
});

const crumbs: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Tools", path: "/tools" },
  { name: "Video downloaders" },
];

export default function VideoDownloadersPage() {
  const tools = toolsBySlugs(VIDEO_INDEX_ORDER);
  return (
    <>
      <Breadcrumbs crumbs={crumbs} selfPath="/tools/video-downloaders" withJsonLd />
      <section className="hero container">
        <span className="eyebrow">Pick the right starting point</span>
        <div className="section-head">
          <h1>Video Downloaders</h1>
          <Link href="/tools" className="section-link">
            View every tool
          </Link>
        </div>
        <p className="intro">
          Choose a focused downloader for YouTube, Facebook, Instagram, TikTok, X, Reddit, Vimeo
          and other supported public video platforms.
        </p>
      </section>

      <section className="section container" style={{ paddingTop: 32 }}>
        <div className="card-grid">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} line={tool.description} formats={tool.formatsBadge} />
          ))}
        </div>
      </section>

      <section className="section container editorial">
        <h2>Choose a platform-specific tool</h2>
        <p>
          A dedicated page gives you instructions and troubleshooting that match the source. The
          same SavePop processing engine remains underneath, so the download workflow stays
          familiar.
        </p>
      </section>
      <section className="section container editorial">
        <h2>Video downloads are source-dependent</h2>
        <p>
          Resolution, audio tracks, subtitles and file formats depend on what the public source
          makes available. Higher quality may require separate streams that SavePop combines
          before download.
        </p>
      </section>
    </>
  );
}
