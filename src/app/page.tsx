import Link from "next/link";
import type { Metadata } from "next";
import { GuideCard, ToolCard } from "@/components/cards";
import { IconCheck } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { QueueButton } from "@/components/QueueButton";
import { Workbench } from "@/components/Workbench";
import { GUIDES } from "@/lib/guides";
import { faqPage, websiteAndOrg } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/meta";
import { HOME_POPULAR, toolsBySlugs } from "@/lib/tools";

export const dynamic = "force-static";

export const metadata: Metadata = buildMetadata({
  title: "Free Video Downloader for YouTube, Facebook & More | SavePop",
  description:
    "Download public videos, playlists and audio from 21 supported sources, including YouTube, Facebook, Instagram, TikTok and X. No ads or account required.",
  path: "/",
});

const HOME_FAQS = [
  {
    q: "Which websites does SavePop support?",
    a: "SavePop supports public media from YouTube, Facebook, Instagram, TikTok, X, Reddit, Twitch, Vimeo, SoundCloud and many more services. Availability can change as platforms update.",
  },
  {
    q: "Is SavePop free?",
    a: "Yes. SavePop is free, open source and does not use ads, paid tiers or an account wall. A community instance can still apply fair-use rate limits.",
  },
  {
    q: "Can I download audio or muted video?",
    a: "Yes. Choose Audio to extract the sound or Mute to keep video without its audio track. Available formats depend on the source.",
  },
  {
    q: "Can SavePop download private media?",
    a: "No. SavePop is intended for publicly accessible media and does not bypass private accounts, subscriptions, access controls or DRM.",
  },
];

const FEATURED_PLATFORMS = [
  { icon: "youtube", name: "YouTube", line: "Videos, Shorts and playlists", href: "/tools/youtube-video-downloader" },
  { icon: "facebook", name: "Facebook", line: "Public videos and Reels", href: "/tools/facebook-video-downloader" },
  { icon: "instagram", name: "Instagram", line: "Reels, posts and stories", href: "/tools/instagram-video-downloader" },
  { icon: "tiktok", name: "TikTok", line: "Videos and photo posts", href: "/tools/tiktok-video-downloader" },
  { icon: "x", name: "X / Twitter", line: "Video and image posts", href: "/tools/twitter-video-downloader" },
  { icon: "soundcloud", name: "SoundCloud", line: "Public tracks and audio", href: "/tools/soundcloud-downloader" },
];

const MORE_PLATFORMS = [
  ["Reddit", "/tools/reddit-video-downloader"],
  ["Twitch Clips", "/tools/twitch-clip-downloader"],
  ["Vimeo", "/tools/vimeo-video-downloader"],
  ["Pinterest", "/tools/pinterest-video-downloader"],
  ["Snapchat", "/tools/snapchat-video-downloader"],
  ["Bluesky", "/tools/bluesky-video-downloader"],
  ["Bilibili", "/tools/bilibili-video-downloader"],
  ["Dailymotion", "/tools/dailymotion-video-downloader"],
  ["Loom", "/tools/loom-video-downloader"],
  ["Newgrounds", "/tools/newgrounds-downloader"],
  ["OK.ru", "/tools/okru-video-downloader"],
  ["Rutube", "/tools/rutube-video-downloader"],
  ["Streamable", "/tools/streamable-video-downloader"],
  ["Tumblr", "/tools/tumblr-video-downloader"],
  ["VK", "/tools/vk-video-downloader"],
] as const;

const STEPS = [
  { title: "Copy a public link", text: "Use the share link for the exact video, Reel, post or playlist." },
  { title: "Choose the output", text: "Keep video and sound, extract audio, mute the clip, or adjust quality." },
  { title: "Download the file", text: "SavePop prepares the media and sends the completed file to your browser." },
];

export default function HomePage() {
  const popular = toolsBySlugs(HOME_POPULAR);
  const guides = GUIDES.slice(0, 3);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [...websiteAndOrg(), faqPage(HOME_FAQS)],
        }}
      />
      <QueueButton />

      {/* Section A — hero / workbench */}
      <section className="hero container">
        <h1>Free online video downloader</h1>
        <div className="workbench" id="download">
          <h2>Paste your link</h2>
          <p className="workbench-lead">Paste a public media link, then press Download.</p>
          <Workbench placeholder="Paste a media URL" presetMode="auto" readShareTarget />
        </div>
        <div className="trust-row">
          <span>No account · No ads · Multiple output options</span>
          <Link href="/tools" className="section-link">
            View all download tools
          </Link>
        </div>
      </section>

      {/* Section B — popular tools */}
      <section className="section container">
        <span className="eyebrow">Choose a focused workflow</span>
        <div className="section-head">
          <h2>Popular download tools</h2>
          <Link href="/tools" className="section-link">
            View all tools
          </Link>
        </div>
        <p className="section-sub">
          Platform pages provide the right instructions, limitations and troubleshooting before
          you download.
        </p>
        <div className="card-grid">
          {popular.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* Section C — three steps */}
      <section className="section container">
        <span className="eyebrow">No guesswork</span>
        <h2>From link to file in three steps</h2>
        <p className="section-sub">
          The main action stays easy to find, while format controls remain close enough when you
          need them.
        </p>
        <div className="card-grid">
          {STEPS.map((step, i) => (
            <div className="step-card" key={step.title}>
              <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section D — supported platforms */}
      <section className="section container">
        <span className="eyebrow">One downloader, many sources</span>
        <h2>Works with the places you already watch.</h2>
        <p className="section-sub">
          Paste a public link from a supported platform. SavePop identifies the source
          automatically and shows the output choices available for that media.
        </p>
        <div className="card-grid">
          {FEATURED_PLATFORMS.map((p) => (
            <Link href={p.href} className="tool-card" key={p.name}>
              <img className="tool-icon" src={`/icons/services/${p.icon}.svg`} alt="" width={40} height={40} loading="lazy" />
              <h3>{p.name}</h3>
              <p className="tool-line">{p.line}</p>
            </Link>
          ))}
        </div>
        <h3 style={{ marginTop: 32 }}>More supported sources</h3>
        <p className="section-sub" style={{ marginBottom: 12 }}>
          21 platforms available
        </p>
        <div className="chip-row">
          {MORE_PLATFORMS.map(([name, href]) => (
            <Link key={name} href={href} className="chip">
              <IconCheck />
              {name}
            </Link>
          ))}
        </div>
        <p className="workbench-note">
          Support applies to publicly accessible media. Available formats vary by source and can
          change when platforms update.
        </p>
        <p>
          <Link href="/tools" className="btn" style={{ marginTop: 8 }}>
            Explore download tools
          </Link>
        </p>
      </section>

      {/* Section E — SEO text block */}
      <section className="section container seo-block editorial">
        <h2>Download videos easily with SavePop</h2>
        <p>
          <strong>
            SavePop is a free online video downloader for saving publicly available videos,
            playlists and audio from popular websites.
          </strong>{" "}
          It works in your browser on desktop and mobile, so there is no software to install and
          no account is required.
        </p>
        <p>
          To download a video online, copy its public URL, paste the link into the download field
          above and select Download. SavePop supports popular services including{" "}
          <Link href="/tools/youtube-video-downloader">YouTube</Link>,{" "}
          <Link href="/tools/facebook-video-downloader">Facebook</Link>,{" "}
          <Link href="/tools/instagram-video-downloader">Instagram</Link>,{" "}
          <Link href="/tools/tiktok-video-downloader">TikTok</Link> and{" "}
          <Link href="/tools/twitter-video-downloader">X / Twitter</Link>, as well as other
          supported media sites.
        </p>
        <h2>Save high-quality MP4 videos and MP3 audio</h2>
        <p>
          Choose the video quality and output format available for the source. Depending on the
          platform, SavePop can provide MP4 or WebM video and audio-only formats such as MP3 or
          OGG. You can also use the{" "}
          <Link href="/tools/youtube-to-mp3">YouTube to MP3 converter</Link> or the{" "}
          <Link href="/tools/youtube-playlist-downloader">YouTube playlist downloader</Link> for a
          focused workflow.
        </p>
        <p>
          Saving media makes it available for offline viewing during travel or when an internet
          connection is limited. Available resolutions and formats depend on the original upload
          and the source platform; SavePop does not increase the quality beyond the source.
          Download only media you are permitted to save.
        </p>
      </section>

      {/* Section F — guides */}
      <section className="section container">
        <span className="eyebrow">Useful before you paste</span>
        <div className="section-head">
          <h2>Download guides</h2>
          <Link href="/guides" className="section-link">
            Read all guides
          </Link>
        </div>
        <div className="card-grid">
          {guides.map((g) => (
            <GuideCard key={g.slug} guide={g} />
          ))}
        </div>
      </section>

      {/* Section G — FAQ */}
      <section className="section container">
        <span className="eyebrow">Good to know</span>
        <h2>Questions, answered</h2>
        <div className="faq-list">
          {HOME_FAQS.map((f) => (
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
