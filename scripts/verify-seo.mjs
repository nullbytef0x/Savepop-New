/**
 * SEO acceptance check (spec §5 + §9): crawls a running SavePop instance and
 * asserts, for every indexable URL:
 *   - HTTP 200
 *   - exact <title> and meta description from the spec table
 *   - exactly one <h1>
 *   - canonical URL present
 *   - robots meta (index, follow, max-image-preview:large…)
 *   - viewport has no maximum-scale
 *   - JSON-LD parses; tool pages carry the 4-node @graph
 *   - twitter:card is summary_large_image; /llms.txt lists every tool and guide
 *   - content visible server-side (hero text present in raw HTML)
 *
 * Usage: node scripts/verify-seo.mjs [baseUrl]   (default http://localhost:3000)
 */

const BASE = process.argv[2] ?? "http://localhost:3000";

/** Exact values from spec §5. */
const PAGES = {
  "/": ["Free Video Downloader for YouTube, Facebook & More | SavePop", "Download public videos, playlists and audio from 21 supported sources, including YouTube, Facebook, Instagram, TikTok and X. No ads or account required."],
  "/tools": ["Video & Audio Download Tools by Platform | SavePop", "Browse SavePop download tools for YouTube, Facebook, Instagram, TikTok, X, playlists and audio-only files. Find the right tool for your public link."],
  "/tools/video-downloaders": ["Free Online Video Downloaders by Platform | SavePop", "Choose a focused downloader for YouTube, Facebook, Instagram, TikTok, X, Reddit, Vimeo and other supported public video platforms."],
  "/tools/audio-downloaders": ["Audio Downloaders & Video to MP3 Tools | SavePop", "Extract audio from public videos or YouTube playlists. Compare MP3 and other output options, then choose the tool that matches your source."],
  "/tools/video-downloader": ["Free Online Video Downloader for 21 Sites | SavePop", "Download public videos from YouTube, Facebook, Instagram, TikTok, X and more. Choose video, audio-only or muted output with no account or ads."],
  "/tools/youtube-video-downloader": ["YouTube Video Downloader – MP4 & Audio | SavePop", "Download public YouTube videos as MP4 or audio. Choose quality, audio language and subtitles from one simple browser-based tool."],
  "/tools/youtube-playlist-downloader": ["YouTube Playlist Downloader to MP4 or MP3 ZIP | SavePop", "Analyze a public YouTube playlist, select only the videos you need, choose MP4 or MP3 and download the completed files in one ZIP archive."],
  "/tools/youtube-to-mp3": ["YouTube to MP3 Converter – Extract Audio Online | SavePop", "Convert the audio from a public YouTube video to MP3 online. Choose an audio bitrate and save a compact file without downloading the video track."],
  "/tools/facebook-video-downloader": ["Facebook Video Downloader for Public Videos & Reels | SavePop", "Download public Facebook videos and Reels from your browser. Paste the Facebook link and save the available video or audio without creating an account."],
  "/tools/instagram-video-downloader": ["Instagram Video & Reels Downloader Online | SavePop", "Download public Instagram videos and Reels online. Paste a post link to save the available video, audio or muted clip from your browser."],
  "/tools/tiktok-video-downloader": ["TikTok Video Downloader – Save Public Clips | SavePop", "Download public TikTok videos from a share link. Save the available video, extract its audio or create a muted copy in your browser."],
  "/tools/twitter-video-downloader": ["X (Twitter) Video Downloader Online | SavePop", "Download videos from public X and Twitter posts. Paste a post URL and save the available video or audio directly from your browser."],
  "/tools/reddit-video-downloader": ["Reddit Video Downloader – Save Public Posts | SavePop", "Download video from public Reddit posts and reddit.com video links. Save the available video or audio from your browser without an account."],
  "/tools/twitch-clip-downloader": ["Twitch Clip Downloader – Save Clips Online | SavePop", "Download public Twitch clips online. Paste a clip URL and save the available video or audio without installing an extension."],
  "/tools/vimeo-video-downloader": ["Vimeo Video Downloader – Save Public Videos | SavePop", "Download publicly accessible Vimeo videos online. Paste a Vimeo URL and save the available video or audio in your browser."],
  "/tools/pinterest-video-downloader": ["Pinterest Video Downloader – Save Video Pins | SavePop", "Download public Pinterest video Pins online. Paste the Pin link to save its available video directly from your browser."],
  "/tools/snapchat-video-downloader": ["Snapchat Video Downloader for Spotlight & Stories | SavePop", "Download publicly shared Snapchat Spotlight videos and stories. Paste the public link and save the available media online."],
  "/tools/bluesky-video-downloader": ["Bluesky Video Downloader – Save Public Videos | SavePop", "Download video from public Bluesky posts. Paste a bsky.app post URL and save the available video or audio online."],
  "/tools/bilibili-video-downloader": ["Bilibili Video Downloader – Save Videos Online | SavePop", "Download public Bilibili videos online. Paste a video URL, choose an available output and save it from your browser."],
  "/tools/dailymotion-video-downloader": ["Dailymotion Video Downloader Online | SavePop", "Download public Dailymotion videos online. Paste the video URL and choose from the formats exposed by the source."],
  "/tools/loom-video-downloader": ["Loom Video Downloader – Save Shared Recordings | SavePop", "Download publicly shared Loom recordings online. Paste a share or embed URL and save the available video file."],
  "/tools/newgrounds-downloader": ["Newgrounds Video & Audio Downloader | SavePop", "Download public Newgrounds video or audio pages. Paste a portal or audio link and save the available media online."],
  "/tools/okru-video-downloader": ["OK.ru Video Downloader – Save Videos Online | SavePop", "Download publicly accessible OK.ru videos. Paste a video or embed URL and save the available video file online."],
  "/tools/rutube-video-downloader": ["Rutube Video Downloader for Videos & Shorts | SavePop", "Download public Rutube videos and Shorts online. Paste a supported Rutube URL and save the available media."],
  "/tools/soundcloud-downloader": ["SoundCloud Downloader – Save Public Audio | SavePop", "Download publicly accessible SoundCloud tracks online. Paste a track or supported share link and save the available audio file."],
  "/tools/streamable-video-downloader": ["Streamable Video Downloader – Save Clips Online | SavePop", "Download public Streamable clips online. Paste a clip, embed or share URL and save the available video."],
  "/tools/tumblr-video-downloader": ["Tumblr Video Downloader – Save Public Posts | SavePop", "Download video from public Tumblr posts. Paste the post URL and save the available video or audio in your browser."],
  "/tools/vk-video-downloader": ["VK Video Downloader – Save Public Videos & Clips | SavePop", "Download public VK videos and clips online. Paste a VK or VK Video URL and save the available video file."],
  "/tools/twitter-gif-downloader": ["Twitter GIF Downloader – Save X GIFs as MP4 | SavePop", "Download GIFs from public X and Twitter posts. Paste the post link and save the animated clip as an MP4 file that plays on any device."],
  "/tools/facebook-reels-downloader": ["Facebook Reels Downloader – Save Public Reels | SavePop", "Download public Facebook Reels online. Paste the Reel link, then save the vertical video, its audio or a muted copy from your browser."],
  "/tools/instagram-reels-downloader": ["Instagram Reels Downloader – Save Public Reels | SavePop", "Download public Instagram Reels online. Paste the Reel link and save the video, its audio or a muted copy in your browser with no login."],
  "/guides": ["Video Download Guides & Troubleshooting | SavePop", "Understand which links work, how format choices affect the result, and what to check when a public video cannot be processed."],
  "/guides/how-to-download-facebook-videos": ["How to Download Facebook Videos Safely | SavePop Guide", "Learn how to copy the correct Facebook video or Reel URL, confirm it is public, choose an output and troubleshoot links that cannot be processed."],
  "/guides/how-to-download-youtube-playlists": ["How to Download a YouTube Playlist to ZIP | SavePop Guide", "Select specific videos from a public YouTube playlist, choose MP4 or MP3 output, add subtitles and package completed files in a ZIP."],
  "/guides/video-download-formats-explained": ["MP4, WebM, MP3 & Video Quality Explained | SavePop", "Understand MP4, WebM, MP3, video resolution, audio bitrate and why some high-quality downloads need browser-side processing."],
  "/guides/download-online-videos-safely": ["How to Download Online Videos Safely | SavePop Guide", "A practical guide to public links, permissions, privacy, file safety and avoiding misleading video downloader sites."],
  "/remux": ["Video Remux Tool – Change Containers Locally | SavePop", "Remux a video or audio file locally in your browser. Change its container for better compatibility without uploading the file or re-encoding the media."],
  "/about/general": ["About SavePop – Free, Open-Source Media Downloader", "Learn how SavePop processes public media links, which platforms and formats it supports, and how the open-source downloader works."],
  "/about/privacy": ["SavePop Privacy – Downloads, Browser Data & Analytics", "Understand how SavePop handles public links, processing instances, browser storage, analytics and downloaded media."],
  "/about/terms": ["SavePop Terms & Responsible Downloading Guidelines", "Read the SavePop usage guidelines for public media, copyright, permissions, prohibited use and third-party processing instances."],
};

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"');

let failures = 0;
let checks = 0;

function assert(path, ok, label, detail = "") {
  checks++;
  if (!ok) {
    failures++;
    console.log(`  ✗ ${path} — ${label}${detail ? `: ${detail}` : ""}`);
  }
}

const entries = Object.entries(PAGES);
console.log(`Verifying ${entries.length} indexable URLs on ${BASE}\n`);

for (const [path, [title, description]] of entries) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  } catch (e) {
    assert(path, false, "fetch failed", String(e));
    continue;
  }
  assert(path, res.status === 200, `status ${res.status}`);
  const html = await res.text();

  const gotTitle = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  assert(path, gotTitle === title, "title mismatch", `got "${gotTitle}"`);

  const gotDesc = decode(
    html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "",
  );
  assert(path, gotDesc === description, "description mismatch", `got "${gotDesc}"`);

  const h1s = html.match(/<h1[\s>]/g) ?? [];
  assert(path, h1s.length === 1, `h1 count = ${h1s.length}`);

  assert(path, html.includes(`<link rel="canonical"`), "canonical missing");

  const viewport = html.match(/<meta name="viewport" content="([^"]*)"/)?.[1] ?? "";
  assert(path, !/maximum-scale/.test(viewport), "viewport blocks pinch-zoom", viewport);

  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? "";
  assert(path, /index, follow/.test(robots) && /max-image-preview:large/.test(robots), "robots meta", robots);

  const twCard = html.match(/<meta name="twitter:card" content="([^"]*)"/)?.[1] ?? "";
  assert(path, twCard === "summary_large_image", "twitter:card", twCard);

  // JSON-LD must parse.
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const [, raw] of ldBlocks) {
    try {
      JSON.parse(raw);
    } catch {
      assert(path, false, "JSON-LD does not parse");
    }
  }
  if (path.startsWith("/tools/") && !path.endsWith("downloaders")) {
    const graph = ldBlocks.map(([, raw]) => JSON.parse(raw)).find((d) => d["@graph"]);
    const types = (graph?.["@graph"] ?? []).map((n) => n["@type"]).sort();
    assert(
      path,
      ["BreadcrumbList", "FAQPage", "HowTo", "WebApplication"].every((t) => types.includes(t)),
      "tool @graph incomplete",
      types.join(","),
    );
  }

  // SSR check: body copy must be in raw HTML (readable without JS).
  assert(path, /Paste|Download|SavePop|remux/i.test(html.slice(html.indexOf("<main"))), "no SSR content");
}

// robots.txt + sitemap + manifest
const robotsTxt = await (await fetch(`${BASE}/robots.txt`)).text();
assert("/robots.txt", /Disallow:\s*\/api/.test(robotsTxt) && /Disallow:\s*\/version\.json/.test(robotsTxt) && /Sitemap:/.test(robotsTxt), "robots.txt content", robotsTxt.replace(/\n/g, " | "));

const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const urlCount = (sitemap.match(/<loc>/g) ?? []).length;
const wantUrls = Object.keys(PAGES).length;
assert("/sitemap.xml", urlCount === wantUrls, `sitemap has ${urlCount} URLs (want ${wantUrls})`);

// llms.txt lists every indexable tool and guide page.
const llms = await (await fetch(`${BASE}/llms.txt`)).text();
assert("/llms.txt", llms.startsWith("# SavePop"), "llms.txt heading");
for (const p of Object.keys(PAGES).filter((p) => /^\/(tools|guides)\/./.test(p) && !p.endsWith("downloaders"))) {
  assert("/llms.txt", llms.includes(`${p})`), `llms.txt missing ${p}`);
}
for (const p of Object.keys(PAGES)) {
  assert("/sitemap.xml", sitemap.includes(`${p === "/" ? "" : p}</loc>`), `sitemap missing ${p}`);
}

const manifest = await (await fetch(`${BASE}/manifest.webmanifest`)).json();
assert("/manifest.webmanifest", manifest.name === "SavePop — save what you love", "manifest name", manifest.name);
assert("/manifest.webmanifest", manifest.theme_color === "#58cc02", "manifest theme_color", manifest.theme_color);
assert("/manifest.webmanifest", manifest.share_target?.params?.url === "u", "manifest share_target");

// settings must be noindex
const settingsHtml = await (await fetch(`${BASE}/settings/appearance`)).text();
assert("/settings/appearance", /noindex/.test(settingsHtml), "settings not noindexed");

console.log(`\n${checks - failures}/${checks} checks passed${failures ? ` — ${failures} FAILED` : " ✓"}`);
process.exit(failures ? 1 : 0);
