import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { ToolCard } from "@/components/cards";
import { buildMetadata } from "@/lib/meta";
import { AUDIO_INDEX_ORDER, toolsBySlugs, VIDEO_INDEX_ORDER } from "@/lib/tools";

export const dynamic = "force-static";

export const metadata: Metadata = buildMetadata({
  title: "Video & Audio Download Tools by Platform | SavePop",
  description:
    "Browse SavePop download tools for YouTube, Facebook, Instagram, TikTok, X, playlists and audio-only files. Find the right tool for your public link.",
  path: "/tools",
});

const crumbs: Crumb[] = [{ name: "Home", path: "/" }, { name: "Tools" }];

export default function ToolsIndexPage() {
  const videoTools = toolsBySlugs(VIDEO_INDEX_ORDER);
  const audioTools = toolsBySlugs(AUDIO_INDEX_ORDER);

  return (
    <>
      <Breadcrumbs crumbs={crumbs} selfPath="/tools" withJsonLd />
      <section className="hero container">
        <h1>Download tools</h1>
        <p className="intro">
          Find the right tool for your public link. Every page uses the same SavePop processing
          engine with instructions that match the source.
        </p>
      </section>

      <section className="section container">
        <span className="eyebrow">Browse by source</span>
        <div className="section-head">
          <h2>Video Downloaders</h2>
          <Link href="/tools/video-downloaders" className="section-link">
            Explore category
          </Link>
        </div>
        <p className="section-sub">
          Choose a focused downloader for YouTube, Facebook, Instagram, TikTok, X, Reddit, Vimeo
          and other supported public video platforms.
        </p>
        <div className="card-grid">
          {videoTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      <section className="section container">
        <span className="eyebrow">Keep the sound</span>
        <div className="section-head">
          <h2>Audio Downloaders</h2>
          <Link href="/tools/audio-downloaders" className="section-link">
            Explore category
          </Link>
        </div>
        <p className="section-sub">
          Extract audio from public videos or YouTube playlists. Compare MP3 and other output
          options, then choose the tool that matches your source.
        </p>
        <div className="card-grid">
          {audioTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>
    </>
  );
}
