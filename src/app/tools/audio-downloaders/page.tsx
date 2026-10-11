import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { ToolCard } from "@/components/cards";
import { buildMetadata } from "@/lib/meta";
import { AUDIO_INDEX_ORDER, toolsBySlugs } from "@/lib/tools";

export const dynamic = "force-static";

export const metadata: Metadata = buildMetadata({
  title: "Audio Downloaders & Video to MP3 Tools | SavePop",
  description:
    "Extract audio from public videos or YouTube playlists. Compare MP3 and other output options, then choose the tool that matches your source.",
  path: "/tools/audio-downloaders",
});

const crumbs: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Tools", path: "/tools" },
  { name: "Audio downloaders" },
];

export default function AudioDownloadersPage() {
  const tools = toolsBySlugs(AUDIO_INDEX_ORDER);
  return (
    <>
      <Breadcrumbs crumbs={crumbs} selfPath="/tools/audio-downloaders" withJsonLd />
      <section className="hero container">
        <span className="eyebrow">Pick the right starting point</span>
        <div className="section-head">
          <h1>Audio Downloaders</h1>
          <Link href="/tools" className="section-link">
            View every tool
          </Link>
        </div>
        <p className="intro">
          Extract audio from public videos or YouTube playlists. Compare MP3 and other output
          options, then choose the tool that matches your source.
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
        <h2>Audio quality starts with the source</h2>
        <p>
          Selecting a larger bitrate does not restore details missing from the original audio.
          Choose a format and bitrate that fit the source and how you plan to listen.
        </p>
      </section>
      <section className="section container editorial">
        <h2>Single videos and playlists</h2>
        <p>
          Use the YouTube to MP3 page for one video. For multiple public videos, the playlist
          downloader can package selected audio files in a ZIP archive.
        </p>
      </section>
    </>
  );
}
