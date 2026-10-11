# SavePop — Full Website Recreation Specification

**Source site:** https://savepop.online/ (legacy SvelteKit build, being retired)
**Target:** Complete rebuild on Node.js, SEO-first, Google-ranking friendly
**Audited:** October 12, 2026 — all 37 indexable URLs scraped + assets, design tokens, metadata, structured data
**Companion document:** `savepop-brand-book.md` (visual identity, colors, typography, voice)

---

## 0. How to use this document (instructions for the AI builder)

This file contains everything needed to recreate savepop.online from scratch: the complete URL inventory, exact page copy, exact `<title>` and meta descriptions, structured-data patterns, global layout, functional behavior, and the performance/SEO requirements the new build must meet. The old site is being deleted because of critical failures (documented in §2) — **do not copy its rendering architecture; do copy its content, URLs, and information architecture exactly** so existing indexing and rankings are preserved.

Build order recommendation: (1) scaffold routes matching §3, (2) implement global layout §4, (3) implement the four page templates §6, (4) pour in content §7, (5) wire SEO system §5, (6) implement downloader functionality §8, (7) verify against the acceptance checklist §9.

---

## 1. Project summary

SavePop is a free, ad-free, no-account web media downloader for **public** links. Users paste a URL from one of 21 supported platforms and download video (MP4/WebM), audio (MP3/OGG/Opus/WAV), or muted video. Flagship extras: a YouTube **playlist downloader** that packages selected videos into a ZIP, a **YouTube → MP3** converter, and a local, on-device **remux** tool. Processing is done by a "community processing instance" (the SavePop media-processing API backend); stream merging happens client-side when possible.

Positioning (repeated verbatim across the site):
- "Public media downloads with clear choices, no ads and no account." (footer tagline)
- "SavePop is not affiliated with the platforms it supports." / "Only download content you have permission to save." (footer fine print)
- Manifest name: **"SavePop — save what you love"**; description: "A fast, private and ad-free media downloader for public videos, audio and photos."

Site structure: 1 homepage, 1 tools index, 2 category pages, 24 tool pages, 1 guides index, 4 guide articles, 1 remux page, 3 about pages, plus a client-side settings app (9 subpages, not in sitemap).

---

## 2. Diagnosed problems in the current site (must be fixed in rebuild)

These are confirmed findings, not guesses:

1. **NO_FCP / zero Lighthouse scores.** The current site wraps 100% of page content in a single root wrapper `<div>` hidden by inline CSS (`opacity: 0`), revealed only when JS hydration adds a `.loaded` class. When JS is delayed or blocked (e.g., PageSpeed Insights' headless Chrome being challenged by Cloudflare bot protection), nothing ever paints → every metric errors with NO_FCP.
   **Requirement:** First paint must NEVER depend on JavaScript. All marketing pages must render complete, visible HTML server-side. No full-page opacity/visibility gating. Anti-flicker tricks, if any, may only apply to tiny elements and must have a pure-CSS fallback.
2. **Cloudflare bot protection interferes with Google's renderers.** Verify in Cloudflare Security → Events; add a WAF skip/allow for verified bots and Lighthouse ("Chrome-Lighthouse" UA), or disable Bot Fight Mode for document + `/_next`-equivalent asset paths.
3. **`maximum-scale=1` in the viewport meta** blocks pinch-zoom → accessibility + Lighthouse "Optimize viewport for mobile" failure. Use `width=device-width, initial-scale=1, viewport-fit=cover` only.
4. **No `<h1>` on the homepage** (hero starts at `<h2>Paste your link</h2>`). The rebuild must give every page exactly one H1 (homepage suggestion in §7.1).
5. **Inefficient cache lifetimes** flagged by PSI. Requirement: hashed static assets → `Cache-Control: public, max-age=31536000, immutable`; HTML → `no-cache` or short max-age with ETag/stale-while-revalidate.
6. **No CrUX field data** (low traffic) — all the more reason lab scores must be clean.
7. Overly strict/fragile **CSP with inline-script hashes** (hash drift breaks hydration silently). Use nonces or external scripts in the rebuild; keep a CSP, but make it build-proof.
8. Residual **third-party/upstream branding** leaks through: legacy mascot images at `/meowbalt/*.png`, CSS vars named `--font-duolingo-sans`/`--font-feather`, and a footer "Source code" link pointing to an external third-party repository. The new application must ship none of these: replace the mascot with an original SavePop character, rename the tokens, and remove or repoint the footer link (see brand book §6).

**Rendering architecture for the rebuild (recommended):** Next.js (App Router) on Node.js, or any Node SSR/SSG framework, with: all 37 marketing/content URLs statically pre-rendered (SSG/ISR); the downloader omnibox as a client-hydrated island inside otherwise-static pages; zero layout shift (reserve space for dynamic widgets); JS not required to read any content.

---

## 3. Complete URL inventory (keep every path identical — no redirects needed)

### 3.1 Indexable pages (all 37 in sitemap.xml, lastmod 2026-08-26)

| # | Path | Template |
|---|------|----------|
| 1 | `/` | Homepage |
| 2 | `/tools` | Tools index |
| 3 | `/tools/video-downloaders` | Category |
| 4 | `/tools/audio-downloaders` | Category |
| 5 | `/tools/video-downloader` | Tool (flagship, generic multi-site) |
| 6 | `/tools/youtube-video-downloader` | Tool (flagship) |
| 7 | `/tools/youtube-playlist-downloader` | Tool (flagship, playlist UI) |
| 8 | `/tools/youtube-to-mp3` | Tool (flagship, audio mode) |
| 9 | `/tools/facebook-video-downloader` | Tool (flagship) |
| 10 | `/tools/instagram-video-downloader` | Tool (flagship) |
| 11 | `/tools/tiktok-video-downloader` | Tool (flagship) |
| 12 | `/tools/twitter-video-downloader` | Tool (flagship) |
| 13–28 | `/tools/{reddit-video,twitch-clip,vimeo-video,pinterest-video,snapchat-video,bluesky-video,bilibili-video,dailymotion-video,loom-video,newgrounds,okru-video,rutube-video,soundcloud,streamable-video,tumblr-video,vk-video}-downloader` (note: `newgrounds-downloader` and `soundcloud-downloader` have no `-video`) | Tool (standard template, §7.5) |
| 29 | `/guides` | Guides index |
| 30 | `/guides/how-to-download-facebook-videos` | Guide article |
| 31 | `/guides/how-to-download-youtube-playlists` | Guide article |
| 32 | `/guides/video-download-formats-explained` | Guide article |
| 33 | `/guides/download-online-videos-safely` | Guide article |
| 34 | `/remux` | Remux app page |
| 35 | `/about/general` | About |
| 36 | `/about/privacy` | About |
| 37 | `/about/terms` | About |

### 3.2 Non-indexed app routes (exist today, keep or simplify)

`/settings/appearance` (default settings route), plus tabs observed: accessibility, video, audio, metadata, local processing, instances, privacy, advanced. `/about` sub-nav = general | privacy | terms. Recommend `noindex` on all `/settings/*`.

### 3.3 robots.txt (reproduce)

```
User-agent: *
Allow: /
Disallow: /api
Disallow: /version.json

Sitemap: https://savepop.online/sitemap.xml
```

### 3.4 sitemap.xml
Regenerate at build time with all 37 URLs and real `<lastmod>` dates.

---

## 4. Global layout (every page)

### 4.1 Header (top bar, 76px, desktop; bottom tab bar on mobile ≤535px)

- Left: logo (icon + wordmark "SavePop") → `/`, aria-label "SavePop home".
- Primary tabs (left group): **Download** (`/`, download icon) · **Tools** (`/tools`, tools icon) · **Guides** (`/guides`, book icon) · **remux** (`/remux`, repeat icon, with a small "β" beta badge).
- Right group: **settings** (`/settings/appearance`, gear icon) · **about** (`/about/general`, info icon).
- Active tab: green tint background `--color-storybook-green`, border `--color-eager-green`.
- Icons: Tabler icons, 24px, stroke ~2–2.2px.
- A floating "processing queue" button (arrow-down icon with circular progress ring + popover listing per-file progress) sits at top-right of content on app pages.

### 4.2 Footer (4-column grid + fine print)

- Brand column: logo + wordmark, tagline "Public media downloads with clear choices, no ads and no account."
- **Video tools:** YouTube downloader, Facebook downloader, Instagram downloader, TikTok downloader.
- **More tools:** Playlist downloader, YouTube to MP3, All download tools (`/tools`), Local remux (`/remux`).
- **Help & project:** Download guides (`/guides`), Privacy (`/about/privacy`), Terms & ethics (`/about/terms`). The old footer also had a "Source code" link to an external third-party repository — **omit it in the new build** (or point it to your own repository only if you open-source the new code).
- Fine print: "SavePop is not affiliated with the platforms it supports." · "Only download content you have permission to save."

### 4.3 Breadcrumbs (marketing pages)
Visible breadcrumb nav + `BreadcrumbList` JSON-LD. Pattern: Home / Tools / Video downloaders / {Tool name}. Guides: Home / Guides / {Article}.

### 4.4 PWA manifest (reproduce values)

```json
{
  "name": "SavePop — save what you love",
  "short_name": "SavePop",
  "description": "A fast, private and ad-free media downloader for public videos, audio and photos.",
  "start_url": "/",
  "icons": [
    { "src": "/icons/savepop-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/savepop-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ],
  "share_target": {
    "method": "GET", "action": "/", "enctype": "application/x-www-form-urlencoded",
    "params": { "text": "u", "url": "u" }
  },
  "theme_color": "#58cc02",
  "background_color": "#ffffff",
  "display": "standalone"
}
```
Share target behavior: a URL shared to the PWA lands in `/?u=<url>` and pre-fills the omnibox.

### 4.5 `<head>` template

- `<title>` and `<meta name="description">` per §5 table.
- Canonical: absolute self URL.
- Robots meta: `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`.
- OG: `og:site_name=SavePop`, `og:type=website` (articles: `article`), `og:title` = title, `og:description` = description, `og:url` = canonical, `og:image=https://savepop.online/icons/savepop-512.png`, `og:image:alt=SavePop media downloader`.
- Twitter: `summary` card mirroring OG.
- `theme-color #ffffff` (light) — consider dark variant via `media` attr.
- Favicon: `/icons/savepop.svg` (SVG) + `/icons/savepop-180.png` apple-touch-icon.
- Viewport: `viewport-fit=cover, width=device-width, initial-scale=1` (**no maximum-scale**).
- `color-scheme: light dark`.

---

## 5. SEO metadata — exact values for every page

| Path | `<title>` | Meta description |
|---|---|---|
| `/` | Free Video Downloader for YouTube, Facebook & More \| SavePop | Download public videos, playlists and audio from 21 supported sources, including YouTube, Facebook, Instagram, TikTok and X. No ads or account required. |
| `/tools` | Video & Audio Download Tools by Platform \| SavePop | Browse SavePop download tools for YouTube, Facebook, Instagram, TikTok, X, playlists and audio-only files. Find the right tool for your public link. |
| `/tools/video-downloaders` | Free Online Video Downloaders by Platform \| SavePop | Choose a focused downloader for YouTube, Facebook, Instagram, TikTok, X, Reddit, Vimeo and other supported public video platforms. |
| `/tools/audio-downloaders` | Audio Downloaders & Video to MP3 Tools \| SavePop | Extract audio from public videos or YouTube playlists. Compare MP3 and other output options, then choose the tool that matches your source. |
| `/tools/video-downloader` | Free Online Video Downloader for 21 Sites \| SavePop | Download public videos from YouTube, Facebook, Instagram, TikTok, X and more. Choose video, audio-only or muted output with no account or ads. |
| `/tools/youtube-video-downloader` | YouTube Video Downloader – MP4 & Audio \| SavePop | Download public YouTube videos as MP4 or audio. Choose quality, audio language and subtitles from one simple browser-based tool. |
| `/tools/youtube-playlist-downloader` | YouTube Playlist Downloader to MP4 or MP3 ZIP \| SavePop | Analyze a public YouTube playlist, select only the videos you need, choose MP4 or MP3 and download the completed files in one ZIP archive. |
| `/tools/youtube-to-mp3` | YouTube to MP3 Converter – Extract Audio Online \| SavePop | Convert the audio from a public YouTube video to MP3 online. Choose an audio bitrate and save a compact file without downloading the video track. |
| `/tools/facebook-video-downloader` | Facebook Video Downloader for Public Videos & Reels \| SavePop | Download public Facebook videos and Reels from your browser. Paste the Facebook link and save the available video or audio without creating an account. |
| `/tools/instagram-video-downloader` | Instagram Video & Reels Downloader Online \| SavePop | Download public Instagram videos and Reels online. Paste a post link to save the available video, audio or muted clip from your browser. |
| `/tools/tiktok-video-downloader` | TikTok Video Downloader – Save Public Clips \| SavePop | Download public TikTok videos from a share link. Save the available video, extract its audio or create a muted copy in your browser. |
| `/tools/twitter-video-downloader` | X (Twitter) Video Downloader Online \| SavePop | Download videos from public X and Twitter posts. Paste a post URL and save the available video or audio directly from your browser. |
| `/tools/reddit-video-downloader` | Reddit Video Downloader – Save Public Posts \| SavePop | Download video from public Reddit posts and reddit.com video links. Save the available video or audio from your browser without an account. |
| `/tools/twitch-clip-downloader` | Twitch Clip Downloader – Save Clips Online \| SavePop | Download public Twitch clips online. Paste a clip URL and save the available video or audio without installing an extension. |
| `/tools/vimeo-video-downloader` | Vimeo Video Downloader – Save Public Videos \| SavePop | Download publicly accessible Vimeo videos online. Paste a Vimeo URL and save the available video or audio in your browser. |
| `/tools/pinterest-video-downloader` | Pinterest Video Downloader – Save Video Pins \| SavePop | Download public Pinterest video Pins online. Paste the Pin link to save its available video directly from your browser. |
| `/tools/snapchat-video-downloader` | Snapchat Video Downloader for Spotlight & Stories \| SavePop | Download publicly shared Snapchat Spotlight videos and stories. Paste the public link and save the available media online. |
| `/tools/bluesky-video-downloader` | Bluesky Video Downloader – Save Public Videos \| SavePop | Download video from public Bluesky posts. Paste a bsky.app post URL and save the available video or audio online. |
| `/tools/bilibili-video-downloader` | Bilibili Video Downloader – Save Videos Online \| SavePop | Download public Bilibili videos online. Paste a video URL, choose an available output and save it from your browser. |
| `/tools/dailymotion-video-downloader` | Dailymotion Video Downloader Online \| SavePop | Download public Dailymotion videos online. Paste the video URL and choose from the formats exposed by the source. |
| `/tools/loom-video-downloader` | Loom Video Downloader – Save Shared Recordings \| SavePop | Download publicly shared Loom recordings online. Paste a share or embed URL and save the available video file. |
| `/tools/newgrounds-downloader` | Newgrounds Video & Audio Downloader \| SavePop | Download public Newgrounds video or audio pages. Paste a portal or audio link and save the available media online. |
| `/tools/okru-video-downloader` | OK.ru Video Downloader – Save Videos Online \| SavePop | Download publicly accessible OK.ru videos. Paste a video or embed URL and save the available video file online. |
| `/tools/rutube-video-downloader` | Rutube Video Downloader for Videos & Shorts \| SavePop | Download public Rutube videos and Shorts online. Paste a supported Rutube URL and save the available media. |
| `/tools/soundcloud-downloader` | SoundCloud Downloader – Save Public Audio \| SavePop | Download publicly accessible SoundCloud tracks online. Paste a track or supported share link and save the available audio file. |
| `/tools/streamable-video-downloader` | Streamable Video Downloader – Save Clips Online \| SavePop | Download public Streamable clips online. Paste a clip, embed or share URL and save the available video. |
| `/tools/tumblr-video-downloader` | Tumblr Video Downloader – Save Public Posts \| SavePop | Download video from public Tumblr posts. Paste the post URL and save the available video or audio in your browser. |
| `/tools/vk-video-downloader` | VK Video Downloader – Save Public Videos & Clips \| SavePop | Download public VK videos and clips online. Paste a VK or VK Video URL and save the available video file. |
| `/guides` | Video Download Guides & Troubleshooting \| SavePop | Understand which links work, how format choices affect the result, and what to check when a public video cannot be processed. *(from page hero — reuse as description)* |
| `/guides/how-to-download-facebook-videos` | How to Download Facebook Videos Safely \| SavePop Guide | Learn how to copy the correct Facebook video or Reel URL, confirm it is public, choose an output and troubleshoot links that cannot be processed. |
| `/guides/how-to-download-youtube-playlists` | How to Download a YouTube Playlist to ZIP \| SavePop Guide | Select specific videos from a public YouTube playlist, choose MP4 or MP3 output, add subtitles and package completed files in a ZIP. |
| `/guides/video-download-formats-explained` | MP4, WebM, MP3 & Video Quality Explained \| SavePop | Understand MP4, WebM, MP3, video resolution, audio bitrate and why some high-quality downloads need browser-side processing. |
| `/guides/download-online-videos-safely` | How to Download Online Videos Safely \| SavePop Guide | A practical guide to public links, permissions, privacy, file safety and avoiding misleading video downloader sites. |
| `/remux` | Video Remux Tool – Change Containers Locally \| SavePop | Remux a video or audio file locally in your browser. Change its container for better compatibility without uploading the file or re-encoding the media. |
| `/about/general` | About SavePop – Free, Open-Source Media Downloader | Learn how SavePop processes public media links, which platforms and formats it supports, and how the open-source downloader works. |
| `/about/privacy` | SavePop Privacy – Downloads, Browser Data & Analytics | Understand how SavePop handles public links, processing instances, browser storage, analytics and downloaded media. |
| `/about/terms` | SavePop Terms & Responsible Downloading Guidelines | Read the SavePop usage guidelines for public media, copyright, permissions, prohibited use and third-party processing instances. |

Guide articles use `og:type=article`. About pages currently omit `| SavePop` suffix (titles already contain "SavePop") — keep as-is.

### 5.1 Structured data (JSON-LD)

Every **tool page** ships one `@graph` with four nodes — verbatim example captured from the playlist page; templatize per tool:

```json
{"@context":"https://schema.org","@graph":[
 {"@type":"WebApplication","name":"YouTube Playlist Downloader",
  "url":"https://savepop.online/tools/youtube-playlist-downloader",
  "description":"<meta description>","applicationCategory":"MultimediaApplication",
  "operatingSystem":"Any",
  "browserRequirements":"Requires a modern web browser with JavaScript enabled",
  "isAccessibleForFree":true,
  "offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}},
 {"@type":"HowTo","name":"How to use <Tool Name>","description":"<hero intro>",
  "step":[{"@type":"HowToStep","position":1,"name":"<step1 title>","text":"<step1 text>"},
          {"@type":"HowToStep","position":2,"name":"<step2 title>","text":"<step2 text>"},
          {"@type":"HowToStep","position":3,"name":"<step3 title>","text":"<step3 text>"}]},
 {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"<q>","acceptedAnswer":{"@type":"Answer","text":"<a>"}} /* ×3 */]},
 {"@type":"BreadcrumbList","itemListElement":[
   {"@type":"ListItem","position":1,"name":"Home","item":"https://savepop.online/"},
   {"@type":"ListItem","position":2,"name":"Tools","item":"https://savepop.online/tools"},
   {"@type":"ListItem","position":3,"name":"Video downloaders","item":"https://savepop.online/tools/video-downloaders"},
   {"@type":"ListItem","position":4,"name":"<Tool Name>","item":"<canonical>"}]}
]}
```

Additions for the rebuild: site-wide `WebSite` + `Organization` (logo `/icons/savepop-512.png`) on `/`; `Article` + `BreadcrumbList` on guides; `FAQPage` on the homepage FAQ. Validate with Google's Rich Results test.

---

## 6. Page templates (anatomy)

### 6.1 Tool page template (used by all 24 tool pages)
1. **Breadcrumbs** (Home / Tools / Video downloaders / {Tool}).
2. **Hero**: eyebrow label, H1, intro paragraph, "supported links" chip row (with ✓ check icons).
3. **Download workbench** (`#download`): H2 "Paste your link to download", lead sentence, formats badge (e.g. "MP4 video · Audio only · Muted video"), instance status pill "connected to community processing" (green dot), omnibox = link input (placeholder "Paste a {platform} URL", maxlength 512) + clear button + Download button (`>> download`), and a "paste" / "paste and download" (mobile) button.
4. **Steps**: eyebrow "Three clear steps", H2 "How to use {Tool Name}", sub "No extension or new account is required.", 3 numbered cards (01/02/03) each with icon, H3, text.
5. **Features**: eyebrow "Designed for the job", H2 "Useful controls, clear expectations", 3 check-mark cards (H3 + text).
6. **Editorial sections** (2, H2 + paragraph(s), optional bullet list).
7. **FAQ**: eyebrow "Answers before you start", H2 "Frequently asked questions", 3 `<details>` items (visible as accordions, mirrored in FAQPage JSON-LD).
8. Footer.

### 6.2 Category page template (`/tools/video-downloaders`, `/tools/audio-downloaders`)
Eyebrow "Pick the right starting point", H1 (category name), link "View every tool" → `/tools`, grid of tool cards (icon, name, full meta-description text, formats line), then 2 short editorial H2 sections.

### 6.3 Guide article template
H1 (article title), reading-time label, numbered/named H2 sections with short paragraphs and bullet lists, then eyebrow "Put the guide into practice" + H2 "Related SavePop tools" + 2–3 tool cards.

### 6.4 About template
App-style document page with sub-nav tabs (general | privacy | terms), lowercase H1, `###` subsections, selectable text.

---

## 7. Page-by-page content (exact copy)

> Copy below is verbatim from the live site. Keep wording; fix only the heading levels noted.

### 7.1 Homepage `/`

**Section A — hero/workbench** (currently H2; in rebuild add a real H1, e.g. "Free online video downloader" or promote "Download videos easily with SavePop" to H1 in the hero):
- H2: "Paste your link" · sub: "Paste a public media link, then press Download." · status: "Ready" · instance pill: "connected to community processing" · buttons: ">> download", "paste" / "paste and download".
- Trust row: "No account · No ads · Multiple output options" + link "View all download tools" → `/tools`.

**Section B — Popular download tools** (eyebrow "Choose a focused workflow"; sub "Platform pages provide the right instructions, limitations and troubleshooting before you download."; link "View all tools"): 6 cards —
YouTube Downloader ("YouTube video tool", MP4 · WebM) · Facebook Downloader ("Facebook videos and reels", MP4 video · Audio only) · Instagram Downloader ("Instagram posts and reels", MP4 video · Audio only) · TikTok Downloader ("Public TikTok videos", MP4 video · Audio only) · Playlist Downloader ("Selective playlist downloads", MP4 ZIP · MP3 ZIP) · YouTube to MP3 ("Audio-only YouTube downloads", MP3 · OGG).

**Section C — From link to file in three steps** (eyebrow "No guesswork"; sub "The main action stays easy to find, while format controls remain close enough when you need them."):
1. "Copy a public link" — "Use the share link for the exact video, Reel, post or playlist."
2. "Choose the output" — "Keep video and sound, extract audio, mute the clip, or adjust quality."
3. "Download the file" — "SavePop prepares the media and sends the completed file to your browser."

**Section D — Works with the places you already watch.** (eyebrow "One downloader, many sources"; intro "Paste a public link from a supported platform. SavePop identifies the source automatically and shows the output choices available for that media.")
Featured 6: YouTube "Videos, Shorts and playlists" · Facebook "Public videos and Reels" · Instagram "Reels, posts and stories" · TikTok "Videos and photo posts" · X / Twitter "Video and image posts" · SoundCloud "Public tracks and audio".
"More supported sources" — "21 platforms available": Reddit, Twitch Clips, Vimeo, Pinterest, Snapchat, Bluesky, Bilibili, Dailymotion, Loom, Newgrounds, OK.ru, Rutube, Streamable, Tumblr, VK.
Disclaimer: "Support applies to publicly accessible media. Available formats vary by source and can change when platforms update."
CTA: "Explore download tools" → `/tools`.

**Section E — SEO text block** (two H2s, keep intact — this is the primary ranking copy):
H2 "Download videos easily with SavePop" — "**SavePop is a free online video downloader for saving publicly available videos, playlists and audio from popular websites.** It works in your browser on desktop and mobile, so there is no software to install and no account is required." + "To download a video online, copy its public URL, paste the link into the download field above and select Download. SavePop supports popular services including YouTube, Facebook, Instagram, TikTok and X / Twitter, as well as other supported media sites." (platform names link to their tool pages)
H2 "Save high-quality MP4 videos and MP3 audio" — "Choose the video quality and output format available for the source. Depending on the platform, SavePop can provide MP4 or WebM video and audio-only formats such as MP3 or OGG. You can also use the YouTube to MP3 converter or the YouTube playlist downloader for a focused workflow." + "Saving media makes it available for offline viewing during travel or when an internet connection is limited. Available resolutions and formats depend on the original upload and the source platform; SavePop does not increase the quality beyond the source. Download only media you are permitted to save."

**Section F — Download guides** (eyebrow "Useful before you paste"; link "Read all guides"): 3 cards = Facebook guide (4 minute read), Playlist guide (5 minute read), Format guide (6 minute read) with their §5 descriptions.

**Section G — Questions, answered** (eyebrow "Good to know") — 4 FAQs:
- "Which websites does SavePop support?" → "SavePop supports public media from YouTube, Facebook, Instagram, TikTok, X, Reddit, Twitch, Vimeo, SoundCloud and many more services. Availability can change as platforms update."
- "Is SavePop free?" → "Yes. SavePop is free, open source and does not use ads, paid tiers or an account wall. A community instance can still apply fair-use rate limits."
- "Can I download audio or muted video?" → "Yes. Choose Audio to extract the sound or Mute to keep video without its audio track. Available formats depend on the source."
- "Can SavePop download private media?" → "No. SavePop is intended for publicly accessible media and does not bypass private accounts, subscriptions, access controls or DRM."

### 7.2 `/tools` (index)
Two category blocks, each: eyebrow + H2 + description + "Explore category" link + card grid (card = icon, name, short eyebrow line, formats).
- **Video Downloaders** (eyebrow "Browse by source"): "Choose a focused downloader for YouTube, Facebook, Instagram, TikTok, X, Reddit, Vimeo and other supported public video platforms." Cards (21): Video Downloader "One link, one clear download"; YouTube Downloader "YouTube video tool"; Playlist Downloader "Selective playlist downloads"; Facebook/Instagram/TikTok as in §7.1B; X Video Downloader "Videos from public posts"; Reddit "Reddit posts and hosted video"; Twitch Clips "Public Twitch clips"; Vimeo "Public Vimeo videos"; Pinterest "Public video Pins"; Snapchat "Spotlight and public stories"; Bluesky "Public Bluesky posts"; Bilibili "Bilibili video links"; Dailymotion "Public Dailymotion videos"; Loom "Shared Loom recordings" (MP4 video); OK.ru "Public OK.ru videos" (Video file); Rutube "Rutube videos and Shorts"; Streamable "Shared Streamable clips"; Tumblr "Public Tumblr media posts"; VK "Public VK videos and clips" (Video file).
- **Audio Downloaders** (eyebrow "Keep the sound"): "Extract audio from public videos or YouTube playlists. Compare MP3 and other output options, then choose the tool that matches your source." Cards (5): YouTube to MP3 (MP3 · OGG); SoundCloud "Public SoundCloud tracks" (Audio file · Configured audio format); Newgrounds "Newgrounds video and audio" (Video · Audio file); Playlist Downloader; Video Downloader.

### 7.3 Category pages
`/tools/video-downloaders`: H1 "Video Downloaders"; cards show each tool's full meta description (§5) + formats incl. "Muted video". Editorial: H2 "Choose a platform-specific tool" — "A dedicated page gives you instructions and troubleshooting that match the source. The same SavePop processing engine remains underneath, so the download workflow stays familiar." H2 "Video downloads are source-dependent" — "Resolution, audio tracks, subtitles and file formats depend on what the public source makes available. Higher quality may require separate streams that SavePop combines before download."
`/tools/audio-downloaders`: H1 "Audio Downloaders"; 5 cards; editorial: H2 "Audio quality starts with the source" — "Selecting a larger bitrate does not restore details missing from the original audio. Choose a format and bitrate that fit the source and how you plan to listen." H2 "Single videos and playlists" — "Use the YouTube to MP3 page for one video. For multiple public videos, the playlist downloader can package selected audio files in a ZIP archive."

### 7.4 Flagship tool pages — full copy

**7.4.1 `/tools/video-downloader`** — eyebrow "One link, one clear download"; H1 "Download videos without the detour"; intro "Paste a public media link, choose the result you need, and let SavePop prepare a clean file for your device. One focused tool supports 21 popular platforms."; chips YouTube · Facebook · Instagram · TikTok · X · Reddit; formats "MP4 video · Audio only · Muted video"; workbench lead "Paste a public video or post link…".
Steps ("How to use Video Downloader"): 01 "Copy a public link" — "Open the post or video and copy its share URL." 02 "Choose the output" — "Keep the video, extract audio or create a muted clip." 03 "Save the file" — "Start the download and choose where your browser should save it."
Features: "Format-aware" — "SavePop inspects the source and returns the useful formats that are actually available." · "Private by design" — "No account, advertising profile or permanent media library is created for your download." · "Device friendly" — "Use the same downloader from a phone, tablet or desktop browser."
Editorial: H2 "A downloader built around the source" — "Different platforms expose media in different ways. SavePop checks the public source first, then offers a compatible result instead of pretending every link has the same quality or format options." H2 "Know what you are allowed to save" — "Use SavePop for public media you own, created, or have permission to download. The tool does not unlock private posts or bypass digital rights management."
FAQs: "Which websites does this video downloader support?" → "The active SavePop instance supports YouTube, Facebook, Instagram, TikTok, X, Reddit, Twitch, Vimeo, SoundCloud and many other public-media sources. Availability can change when a platform changes its delivery system." · "Can I download only the audio?" → "Yes. Select Audio before downloading. SavePop can prepare common audio formats when the source and selected instance support them." · "Does SavePop keep a permanent copy of my download?" → "No. SavePop processes and streams the requested media but is not designed as a permanent media-storage service."

**7.4.2 `/tools/youtube-video-downloader`** — eyebrow "YouTube video tool"; H1 "YouTube video downloader"; intro "Save a public YouTube video in the format that fits your device. SavePop supports selectable video quality, audio-only output, alternate audio tracks when available, and subtitle options."; chips YouTube · YouTube Shorts · youtu.be links; formats "MP4 · WebM · MP3".
Steps: 01 "Copy the video URL" — "Use the YouTube share menu or copy the address from your browser." 02 "Paste and configure" — "Paste the URL, then choose video, audio or mute and adjust quality in Settings if needed." 03 "Download" — "SavePop prepares the streams and sends the finished file to your browser."
Features: "Quality controls" — "Choose a target quality instead of downloading an unnecessarily large file." · "Audio tracks" — "Keep the original track or select an available dubbed track." · "Subtitle choices" — "Embed supported subtitles or save them as a separate file."
Editorial: H2 "Video quality and file size" — "Higher resolutions usually produce larger files. If a selected format uses separate video and audio streams, SavePop can combine them before saving the final file." Bullets: "Use 1080p or 720p for everyday playback." / "Choose a lower resolution for limited storage or slower connections." / "Use audio-only when you do not need the picture." H2 "Public videos only" — "The downloader is intended for publicly accessible videos. Private, paid, members-only, age-gated or DRM-protected media may not be available."
FAQs: 1080p ("When that quality is available for the video, select 1080p in video settings. Some high-resolution videos require separate audio and video streams, which SavePop combines for the final file."), subtitles ("Yes, when captions are available. You can choose an available language and either embed subtitles or save a separate subtitle file."), failures ("The video may be private, restricted, removed, protected, or temporarily affected by a YouTube delivery change. Confirm the URL opens publicly and try again later.").

**7.4.3 `/tools/youtube-playlist-downloader`** — eyebrow "Selective playlist downloads"; H1 "Download a YouTube playlist your way"; intro "Paste a playlist URL to load its public videos. Select individual entries, filter the list, choose video or MP3 output, configure subtitles, and receive the completed items in a ZIP archive."; chip "YouTube playlists"; formats "MP4 ZIP · MP3 ZIP · Embedded subtitles"; workbench lead "Paste a YouTube playlist URL…".
Steps: 01 "Paste the playlist URL" — "Use a YouTube URL that contains a playlist ID in the list parameter." 02 "Select and configure" — "Choose videos, MP4 or MP3 quality, audio track and optional subtitles." 03 "Download the ZIP" — "SavePop processes selected videos in order and packages successful files together."
Features: "Choose individual videos" — "Download the entries you need instead of being forced to process the entire playlist." · "Visible progress" — "Each selected video shows its waiting, preparing, downloading and completed state." · "One ZIP archive" — "Completed files are packaged into one archive with ordered, readable filenames."
Editorial: H2 "Selective downloads save time" — "Large playlists often contain videos you already have or do not need. Search within the playlist and select only the entries you want before processing begins." H2 "How playlist ZIP files work" — "Selected items are processed one at a time in your browser session. Successfully downloaded files are then placed in an uncompressed ZIP archive so the media is not re-encoded again." Bullets: "Keep the page open while processing." / "Large playlists require enough device memory for the ZIP." / "Failed items are reported instead of silently creating empty files."
FAQs: partial playlist ("Yes. After the playlist loads, unselect everything or filter by title, then choose only the videos you need."), MP3 ("Yes. Select an MP3 bitrate from the default format menu. Each chosen video is converted to an audio file and added to the ZIP."), subtitles ("For video output, choose no subtitles, embedded subtitles or separate SRT files. Subtitle availability depends on each playlist video.").

**7.4.4 `/tools/youtube-to-mp3`** — eyebrow "Audio-only YouTube downloads"; H1 "Convert YouTube videos to MP3"; intro "When you only need the sound, SavePop can extract the audio track from a public YouTube video and prepare an MP3 file for podcasts, lectures, music you own, or offline reference."; chips YouTube · YouTube Shorts; formats "MP3 · OGG · Opus".
Steps: 01 "Copy the YouTube URL" — "Choose a public video and copy its link." 02 "Select Audio" — "The Audio mode is selected on this page. Adjust format or bitrate in audio settings." 03 "Save the MP3" — "Start the download and save the prepared audio file."
Features: "Audio-only transfer" — "Skip the visual track when you only need sound." · "Bitrate control" — "Choose a practical balance between audio quality and file size." · "Metadata options" — "Keep useful source metadata when it is available and enabled."
Editorial: H2 "Choosing an audio bitrate" — "A higher bitrate can retain more detail but creates a larger file. The source audio quality sets the upper limit; converting to a higher bitrate cannot restore detail that is not in the original stream." Bullets: "128 kbps is compact for speech." / "192 kbps is a balanced everyday option." / "256 or 320 kbps creates larger files and is best reserved for strong source audio." H2 "Use audio responsibly" — "Only download or convert material you own or are permitted to save. SavePop does not grant rights to copyrighted audio."
FAQs: quality ("No. The output cannot contain more detail than the source audio. A higher bitrate mainly avoids adding more compression loss."), playlist ("Yes. Use the YouTube Playlist Downloader, select an MP3 format, and choose the playlist entries you want in the ZIP."), formats ("No. SavePop also supports formats such as OGG, Opus and WAV depending on your settings and browser capabilities.").

**7.4.5 `/tools/facebook-video-downloader`** — eyebrow "Facebook videos and reels"; H1 "Download public Facebook videos"; intro "SavePop handles public Facebook video and Reel links in one place. Copy the full share URL, paste it below, and choose video, audio-only or muted output."; chips Facebook videos · Facebook Reels · fb.watch links.
Steps: 01 "Open the public video" — "Use Facebook's Share action and copy the public link." 02 "Paste the complete URL" — "Keep the full facebook.com or fb.watch address so the media can be identified." 03 "Choose and download" — "Select Auto, Audio or Mute and save the returned file."
Features: "Reel and video links" — "Use public facebook.com and fb.watch sharing URLs." · "No Facebook login here" — "SavePop does not ask for your Facebook password or create an account." · "Clear output choices" — "Download the normal video, extract audio, or remove the audio track."
Editorial: H2 "Why some Facebook links do not work" — "Facebook pages can look public while the media itself still requires a login, belongs to a private group, has audience restrictions, or has been removed. SavePop can process only links its server can access as public media." Bullets: "Confirm the video opens in a private browser window." / "Copy the video or Reel share link, not a profile page." / "Try the canonical facebook.com link when a shortened link has expired." H2 "Video, audio or muted output" — "Auto keeps the normal media. Audio extracts the soundtrack when possible. Mute keeps the picture but removes audio, which is useful for editing or silent presentations."
FAQs: Reels ("Yes, when the Reel is publicly accessible and Facebook exposes a downloadable media stream for it."), cannot find media ("The URL may point to a private or restricted post, an expired share page, or a page without downloadable video. Test whether the exact link opens while signed out."), private ("No. SavePop is designed for public media and does not bypass Facebook privacy controls.").

**7.4.6 `/tools/instagram-video-downloader`** — eyebrow "Instagram posts and reels"; H1 "Download Instagram videos and Reels"; intro "Copy a public Instagram post or Reel link and paste it into SavePop. The downloader identifies the available public media and prepares the output you choose."; chips Instagram posts · Instagram Reels.
Steps: 01 "Copy the Instagram link" — "Open the public post or Reel, choose Share, then copy its link." 02 "Paste it into SavePop" — "Use the full post URL and choose the output mode." 03 "Save the media" — "Download the prepared file to your phone or computer."
Features: "Reels supported" — "Use the normal share link from a publicly accessible Reel." · "Simple output modes" — "Keep the full clip, extract audio or create a silent video." · "Works in your browser" — "There is no separate downloader extension to install."
Editorial: H2 "Public Instagram media only" — "Private accounts, Close Friends content, direct messages and login-only media are not supported. A post must be accessible publicly for SavePop to retrieve it." H2 "Troubleshooting an Instagram link" — "If the post opens publicly but no media is found, copy a fresh link from the post itself. Platform changes can also temporarily affect availability, so retry later if the source is valid."
FAQs: no login ("A public Reel can often be downloaded without signing into SavePop. Instagram may still restrict some content based on its own access rules."), private ("No. SavePop does not bypass account privacy settings or request your Instagram credentials."), audio only ("Choose Audio before downloading. Audio extraction is available when the source includes a usable audio stream.").

**7.4.7 `/tools/tiktok-video-downloader`** — eyebrow "Public TikTok videos"; H1 "Download public TikTok videos"; intro "Paste a public TikTok share link to save the available clip. Choose the normal video, an audio-only file, or a muted version for editing."; chips TikTok · vm.tiktok.com links.
Steps: 01 "Copy the share link" — "Open a public TikTok, tap Share and choose Copy link." 02 "Paste and choose" — "Paste the URL and select Auto, Audio or Mute." 03 "Download" — "Save the result your browser receives."
Features: "Share-link ready" — "Long and shortened public TikTok URLs are supported when accessible." · "Flexible output" — "Save the full clip, sound only, or a muted video." · "No app installation" — "The workflow runs through the browser on mobile and desktop."
Editorial: H2 "What a TikTok download includes" — "The exact result depends on the streams TikTok makes available for that public post. SavePop reports the usable output instead of promising a quality the source does not provide." H2 "When a TikTok link fails" — "Deleted, private, friends-only, region-restricted or age-restricted clips may not be retrievable. Try opening the link while signed out to confirm it is public."
FAQs: audio only ("Yes. Select Audio to extract the available soundtrack into your configured audio format."), private ("No. Only publicly accessible media is supported."), watermark ("SavePop does not add its own watermark. Any branding already contained in the source stream can remain in the downloaded file.").

**7.4.8 `/tools/twitter-video-downloader`** — eyebrow "Videos from public posts"; H1 "Download videos from X and Twitter"; intro "Use a public x.com or twitter.com post URL to save its available video. SavePop supports normal video, audio-only and muted output without requiring an account on SavePop."; chips X · Twitter.
Steps ("How to use X Video Downloader"): 01 "Copy the post URL" — "Open the public post that contains the video and copy its link." 02 "Paste the full link" — "Use the post URL, not a profile or search page." 03 "Save the result" — "Choose video, audio or mute and download the available media."
Features: "Both domains" — "Use public x.com and legacy twitter.com post links." · "Focused workflow" — "Paste the post URL, choose the output and download." · "No SavePop account" — "The downloader does not require a profile or download history."
Editorial: H2 "Use the post URL" — "A profile, hashtag or search URL does not identify one piece of media. Copy the direct public post address so SavePop can find the attached video." H2 "Availability depends on the post" — "Protected accounts, deleted posts, private communities and restricted media are not supported. Output quality is limited to the streams published by the source."
FAQs: both domains ("SavePop recognizes both domains for publicly accessible posts."), protected ("No. SavePop does not bypass protected-account or login restrictions."), audio ("Select Audio before downloading to extract the available sound track.").

### 7.5 Standard tool pages (16 platforms) — shared template + per-platform data

Shared skeleton (fill `{…}` from the table):
- Workbench lead: "Paste a {public …} URL. Choose the result below, then press Download."
- Step 2: "Paste it into SavePop" — "Use the complete public URL so SavePop can identify the {platform, lowercase} media."
- Step 3: "Choose and download" — "Select an available video or audio option and save the prepared file." (video-only platforms: "Select an available video option and save the prepared file.")
- Feature cards: "Supported public links" → {Supported line}; "Useful output choices" → "Save the available {formats lowercase} without installing a browser extension."; "Clear limitations" → {Limitations line}.
- Editorial 1: H2 "Which {Tool} links work?" = {Supported line} + {Step-1 tip}.
- Editorial 2: H2 "Why a {Tool} download may fail" = {Limitations line} + standard bullets: "Confirm the exact media opens without signing in." / "Copy a fresh link from the original post or media page." / "Retry later if the source has temporarily changed its delivery system."
- FAQs: "Can I download public {Platform} media?" → {Supported line} + "Paste the direct public URL above to see the formats currently available." · "Can I save {Platform} audio only?" → "Yes, when the source includes a usable audio track. Select Audio before starting the download." (video-only platforms: "This source is offered as a video download. A separate audio-only result is not available for this service.") · "Can SavePop access private {Platform} content?" → "No. " + {Limitations line}.

| Platform (Tool name) | Eyebrow | H1 | Hero intro | Chips | Formats badge |
|---|---|---|---|---|---|
| Reddit | Reddit posts and hosted video | Download videos from Reddit | Paste the direct URL of a public Reddit post or hosted video. SavePop finds the media attached to that post and presents the available download choices. | Reddit posts · Reddit-hosted video · reddit.com/video links | MP4 video · Audio only · Muted video |
| Twitch Clips | Public Twitch clips | Download public Twitch clips | Save a public Twitch clip from its direct clip page. This tool is designed for clips rather than complete live streams or subscriber-only broadcasts. | twitch.tv clips · clips.twitch.tv | MP4 video · Audio only · Muted video |
| Vimeo | Public Vimeo videos | Download public Vimeo videos | Use the direct Vimeo video URL to retrieve formats exposed by the public player. Password-protected links work only when the URL itself contains valid public access information. | Vimeo videos · Vimeo player links · Public shared videos | MP4 video · Audio only · Muted video |
| Pinterest | Public video Pins | Download video Pins from Pinterest | Paste a direct link to a public video Pin. SavePop identifies the media on the Pin page and offers the available download result. | Pinterest video Pins · pinterest.com links · pin.it links | MP4 video · Audio only · Muted video |
| Snapchat | Spotlight and public stories | Download public Snapchat videos | Use a public Snapchat Spotlight or shared Story link. SavePop processes only media that can be opened publicly from the supplied URL. | Snapchat Spotlight · Public stories · snapchat.com share links | MP4 video · Audio only · Muted video |
| Bluesky | Public Bluesky posts | Download videos from Bluesky | Paste the direct bsky.app URL of a public post containing video. SavePop resolves the post and prepares its publicly available media. | Bluesky posts · bsky.app links | MP4 video · Audio only · Muted video |
| Bilibili | Bilibili video links | Download public Bilibili videos | Use a standard Bilibili video page, supported short link or Bilibili TV URL. Available quality depends on the streams exposed for that video. | bilibili.com videos · b23.tv links · Bilibili TV | MP4 video · Audio only · Muted video |
| Dailymotion | Public Dailymotion videos | Download Dailymotion videos | Paste a direct Dailymotion video URL to retrieve its available public streams. Choose video, audio-only or muted output when available. | dailymotion.com videos | MP4 video · Audio only · Muted video |
| Loom | Shared Loom recordings | Download shared Loom videos | Use a Loom share or embed link that can be viewed without signing in. SavePop retrieves the available recording as a video file. | Loom share links · Loom embed links | MP4 video *(video-only)* |
| Newgrounds | Newgrounds video and audio | Download media from Newgrounds | SavePop supports public Newgrounds portal videos and audio-listen pages. Paste the exact media page to retrieve its available file. | Newgrounds portal videos · Newgrounds audio pages | Video · Audio file |
| OK.ru | Public OK.ru videos | Download public OK.ru videos | Use a direct OK.ru video page or embed link. SavePop checks the public source and returns the video format made available by that page. | OK.ru videos · OK.ru embed links | Video file *(video-only)* |
| Rutube | Rutube videos and Shorts | Download Rutube videos and Shorts | Paste a direct Rutube video, Short or supported embed URL. SavePop retrieves the public media streams made available by the source. | Rutube videos · Rutube Shorts · Rutube embeds | MP4 video · Audio only · Muted video |
| SoundCloud | Public SoundCloud tracks | Download public SoundCloud tracks | Paste a public SoundCloud track URL or supported share link. SavePop retrieves the audio made available for that track without requiring a SavePop account. | SoundCloud tracks · on.soundcloud.com links · Private share links with a valid key | Audio file · Configured audio format |
| Streamable | Shared Streamable clips | Download Streamable video clips | Use a direct Streamable clip or embed link. SavePop identifies the public video and prepares the available download result. | Streamable clips · Embed links · Shared video URLs | MP4 video · Audio only · Muted video |
| Tumblr | Public Tumblr media posts | Download videos from Tumblr | Paste the URL of a public Tumblr post that contains media. SavePop resolves the post and offers the video or audio streams available from the source. | Tumblr posts · Public Tumblr blogs | MP4 video · Audio only · Muted video |
| VK | Public VK videos and clips | Download public VK videos and clips | Use a direct VK video, clip or supported VK Video URL. SavePop retrieves the video stream exposed by the public page. | VK videos · VK clips · vkvideo.ru links | Video file *(video-only)* |

| Platform | Step-1 title & tip | Supported-links line | Limitations line |
|---|---|---|---|
| Reddit | "Copy the Reddit link" — Open the post itself and copy its Share link rather than a subreddit or search page. | SavePop supports public Reddit post URLs and direct Reddit-hosted video links. | Deleted posts, private communities, mature-content gates and externally embedded media may not be retrievable. |
| Twitch Clips | "Copy the Twitch Clips link" — Use the clip Share menu and copy the clip URL, not the channel or live-stream address. | Direct public Twitch clip links from twitch.tv and clips.twitch.tv are supported. | Full streams, subscriber-only videos, deleted clips and restricted broadcasts are not supported by this clip downloader. |
| Vimeo | "Copy the Vimeo link" — Copy the URL of the individual video rather than a channel, showcase or profile page. | SavePop recognizes standard Vimeo pages, player links and publicly shared video URLs. | Private, domain-restricted, rental, DRM-protected or removed videos cannot be downloaded. |
| Pinterest | "Copy the Pinterest link" — Open the individual Pin, choose Share, and copy that Pin's link instead of a board URL. | Public video Pin pages and current Pinterest short links are supported. | Private boards, image-only Pins, deleted posts and links that require an account may not provide downloadable video. |
| Snapchat | "Copy the Snapchat link" — Copy the share link for the exact Spotlight item or public Story while it is still available. | Public Spotlight, Story and supported Snapchat share links can be processed. | Private Snaps, direct messages, friends-only stories and expired content are not accessible. |
| Bluesky | "Copy the Bluesky link" — Copy the URL for the individual post, not a profile, feed or search page. | Direct public Bluesky post links containing hosted video are supported. | Deleted posts, blocked content, moderation-restricted media and posts without video cannot be downloaded. |
| Bilibili | "Copy the Bilibili link" — Copy the individual video's share link and keep the page or part information when it appears in the URL. | Standard Bilibili video pages, supported short links and TV video URLs are recognized. | Login-only, paid, region-restricted, private or removed videos may not expose usable media streams. |
| Dailymotion | "Copy the Dailymotion link" — Use the individual video URL rather than a creator profile, playlist or search page. | Direct public Dailymotion video pages are supported. | Private, geo-restricted, age-restricted, protected or removed videos may not be available. |
| Loom | "Copy the Loom link" — Copy the recording's Share link and confirm it opens in a signed-out browser window. | Publicly viewable Loom share and embed URLs are supported. | Workspace-only, password-protected, deleted and owner-restricted recordings cannot be accessed. |
| Newgrounds | "Copy the Newgrounds link" — Open the individual video or audio entry and copy its full Newgrounds URL. | Public portal/view video pages and audio/listen pages are supported. | Removed, unpublished, age-restricted or login-only submissions may not be available. |
| OK.ru | "Copy the OK.ru link" — Copy the individual video's URL rather than a profile, group or feed page. | Direct OK.ru video and video-embed URLs are supported. | Private, login-only, region-restricted, protected or removed videos cannot be retrieved. |
| Rutube | "Copy the Rutube link" — Use the exact video or Short page; retain any access key included in a legitimately shared URL. | Public Rutube video, Shorts, embed and supported Yappy URLs are recognized. | Private links without a valid shared key, geo-restricted, protected and removed videos may fail. |
| SoundCloud | "Copy the SoundCloud link" — Copy the individual track's Share link rather than an artist profile, set or feed page. | Public tracks and legitimately shared private-track URLs containing a valid access key are supported. | Deleted tracks, expired private-share keys, region restrictions and source playback limits can prevent access. |
| Streamable | "Copy the Streamable link" — Copy the link for the individual clip while it remains available on Streamable. | Public Streamable clip, embed and supported share URLs are recognized. | Expired, deleted, private or password-protected clips cannot be retrieved. |
| Tumblr | "Copy the Tumblr link" — Open the individual post and copy its permalink instead of the blog homepage or dashboard URL. | Public Tumblr post and blog-view URLs containing hosted media are supported. | Private blogs, deleted posts, login-only content and externally embedded media may not be retrievable. |
| VK | "Copy the VK link" — Copy the exact video or clip URL, including a legitimate access key when one is part of the shared link. | Public VK video, clip and supported vkvideo.ru URLs are recognized. | Private, login-only, region-restricted, protected and deleted VK media cannot be downloaded. |

### 7.6 Guides

**`/guides` index** — eyebrow "Download guides"; H1 "Helpful download guides"; sub "Understand which links work, how format choices affect the result, and what to check when a public video cannot be processed." Numbered cards 01–04: (01, "Facebook download guide") How to download a public Facebook video — 4 minute read; (02, "YouTube playlist guide") How to download selected videos from a YouTube playlist — 5 minute read; (03, "Format guide") Video download formats, quality and audio explained — 6 minute read; (04, "Safety guide") How to download online videos safely and responsibly — 5 minute read. Card blurbs = article meta descriptions (§5).

**Article 1 — How to download a public Facebook video** (`og:type=article`):
H2 "1. Confirm the video is public" — "Open the video in a private browsing window where you are not signed into Facebook. If Facebook asks for access or the post is limited to a group or audience, a public downloader cannot retrieve it."
H2 "2. Copy the video or Reel link" — "Use the Share menu on the specific video or Reel. Avoid copying a profile, feed or group URL because it does not identify one downloadable media item."
H2 "3. Choose the output you need" — "Auto keeps video and sound. Audio extracts the soundtrack. Mute keeps the picture without sound. Available resolution depends on the source stream."
H2 "Troubleshooting" — "If a valid public link fails, copy a fresh canonical facebook.com link and retry. Platform delivery changes can cause temporary errors; private and removed posts remain unavailable." Bullets: "Check the exact URL while signed out." / "Use the post or Reel share link." / "Remove accidental text copied before or after the URL." / "Retry later if Facebook has changed its delivery format."
Related tools: Facebook Downloader, Video Downloader.

**Article 2 — How to download selected videos from a YouTube playlist**:
H2 "1. Use a playlist URL" — "Copy a YouTube URL that includes the list parameter. A single watch URL without a playlist ID opens the normal video downloader instead."
H2 "2. Select individual entries" — "After analysis, use Select all, the title filter and each video checkbox to build the exact set you want. The selected count updates before processing begins."
H2 "3. Choose MP4, MP3 and subtitles" — "MP4 keeps video. MP3 creates audio-only files. For video output, subtitles can be embedded or added as separate SRT files when captions are available."
H2 "4. Keep the page open" — "Selected entries are processed one at a time and then packaged in the browser. Very large selections need more time, memory and storage, so smaller batches are more reliable on mobile devices."
Related tools: Playlist Downloader, YouTube Downloader, YouTube to MP3.

**Article 3 — Video download formats, quality and audio explained**:
H2 "MP4 and WebM" — "MP4 with H.264 is widely compatible across phones, computers, editors and TVs. WebM can offer efficient modern codecs, but support varies in older apps and devices."
H2 "Resolution is not the whole quality story" — "1080p describes frame dimensions, not encoding quality. Bitrate, codec and source quality also affect detail. A lower-resolution clean source can look better than a heavily compressed larger frame."
H2 "MP3 and audio bitrates" — "MP3 is broadly compatible. Opus is often more efficient, while WAV is much larger and does not improve already compressed source audio." Bullets: "128 kbps: compact speech and casual listening." / "192 kbps: balanced quality and size." / "256–320 kbps: larger files for strong source audio."
H2 "Why processing can take longer" — "Some platforms deliver video and audio separately at higher resolutions. SavePop may need to fetch and combine both streams before your final file is ready."
Related tools: Video Downloader, YouTube Downloader, YouTube to MP3.

**Article 4 — How to download online videos safely and responsibly**:
H2 "Use content you can legally save" — "Download media you created, own, have permission to use, or that is offered under terms allowing download. A public page does not automatically grant reuse rights."
H2 "Never share a social password" — "A public-link downloader should not need your YouTube, Facebook, Instagram or TikTok password. Do not paste session tokens or private-account credentials into an untrusted service."
H2 "Check the downloaded file" — "Confirm the filename and file type before opening it. Keep your browser and operating system updated, and avoid sites that force unrelated extensions or executable installers."
H2 "Understand processing" — "SavePop sends the public link to its processing server and may combine streams in your browser. It does not claim that every source can be processed locally or that restricted media can be unlocked."
Related tools: Video Downloader, Facebook Downloader, Instagram Downloader.

### 7.7 `/remux`
Eyebrow "Private, on-device tool"; H1 "Remux video and audio locally"; sub "Change a compatible media container without uploading the file or re-encoding its streams."
File dropzone: "drag or select files" + "supported formats: mp4, webm, mp3, ogg, opus, wav, m4a." (mascot "question" illustration beside it today).
Three info notes (lowercase, app voice): **what does remux do?** "remux fixes any issues with the file container, such as missing time info. it helps increase compatibility with old software, such as vegas pro and windows media player." · **how does it work?** "remuxing takes existing codec data and copies it over to a new media container. it's lossless; media data doesn't get re-encoded." · **on-device processing** "SavePop remuxes files locally. files never leave your device, so processing is nearly instant."

### 7.8 About pages (sub-nav: general | privacy | terms)

**`/about/general`** — H1 "about SavePop". Sections (H3 + prose, all verbatim):
"save public media without the clutter" — "SavePop is a straightforward media downloader for public links. Paste a link from a supported platform, choose the result you want, and save it to your device." + "It can handle video, audio, photos, clips, subtitles, and metadata when the source platform makes them available. There are no accounts, advertising pop-ups, or paid download tiers in the SavePop interface."
"how a download works" — "When you submit a link, SavePop sends the link and your selected options to the active processing instance. That instance finds the available media streams and returns the best matching result." + "Some platforms provide video and audio separately. When your browser supports it, SavePop combines those streams directly on your device. Other results are streamed through the processing instance without becoming a permanent file on that server." + "Source availability, quality, and speed can change because each supported platform controls its own media delivery."
"formats and quality" — "**Auto** chooses a sensible video result. **Audio** saves or converts the audio track. **Mute** creates a video without sound." + "Additional controls in settings let you choose quality, codecs, containers, audio formats, filenames, subtitles, and metadata. A requested option may be unavailable when the original post does not provide a compatible source."
"designed around people" — "SavePop is designed to be quick to understand, comfortable on mobile and desktop, and respectful of your attention. The interface avoids deceptive buttons, forced registrations, behavioral advertising, and artificial download limits." + "Accessibility preferences and download settings stay on your device so the experience remains consistent without requiring a profile."

**`/about/privacy`** — H1 "privacy". Sections: "privacy at a glance", "data stored in your browser", "data needed for a request" (3 bullets: the public URL you submit; format/quality/subtitle/metadata options needed for the request; ordinary network information such as IP address and request headers), "media processing", "services involved" — full verbatim text as captured (see source scrape; ~9 paragraphs ending "Avoid downloading sensitive material through an instance you do not trust.").

**`/about/terms`** — H1 "responsible use". Sections: "using SavePop responsibly", "what SavePop is for", "respect creators and platforms", "what is not allowed" (5 bullets: access private, paid, or DRM-protected content without authorization; infringe copyright, privacy, publicity, or other legal rights; distribute malware, abusive material, or deceptive copies; overload, scrape, or automate requests in a way that harms the service or source platforms; bypass access controls or use another person's credentials), "availability and results", "your responsibility" — full verbatim text as captured, ending "Keep backups of important files and verify downloaded content before opening or sharing it."

---

## 8. Functional specification

1. **Omnibox / downloader widget** (home + every tool page): URL input (maxlength 512) with link icon → spinner while processing; Clear (×) button; Download button disabled until valid URL; Paste button (desktop label "paste", mobile "paste and download" — paste triggers immediate download on mobile). Platform auto-detected from URL. Modes: **Auto / Audio / Mute**; quality, codec, container, filename style, subtitle and metadata preferences come from Settings. Tool pages pre-configure the relevant mode (e.g. `/tools/youtube-to-mp3` preselects Audio).
2. **Backend**: SavePop processing API ("community processing instance"); the UI shows connection status pill. Keep API under `/api` (robots-disallowed) or a subdomain. Multi-result responses (e.g. image posts) open a **picker dialog** (thumbnail grid). Errors surface a dialog with mascot illustration and plain-language message.
3. **Processing queue**: floating button with circular progress; popover lists items (filename, status, per-file progress bar, retry/remove actions); states: waiting → preparing → downloading → completed/failed.
4. **Playlist flow** (`/tools/youtube-playlist-downloader`): analyze playlist URL (`list` param) → list entries with thumbnails/checkboxes → Select all + title filter + selected count → per-item sequential processing with visible state → package successful files into **uncompressed ZIP** client-side → report failed items. Warn: keep page open; memory limits on mobile.
5. **Remux** (`/remux`): fully client-side (WASM ffmpeg-style remuxing); drag-and-drop or file picker; input formats mp4, webm, mp3, ogg, opus, wav, m4a; lossless container rewrite; files never uploaded.
6. **Settings app**: tabs appearance (theme auto/light/dark; "auto theme switches between light and dark themes depending on your device's display mode."), accessibility (reduce motion/transparency), video (quality/codec), audio (format/bitrate), metadata, local processing, instances (community/custom instance switcher), privacy, advanced. All stored in `localStorage`; no account.
7. **PWA**: installable, share_target → prefill omnibox, offline shell optional.
8. **noscript**: content must remain fully readable without JS (SSR); only the downloader widget may show a "JavaScript required for downloads" note — do NOT hide the page.
9. **404**: branded page with search/links to `/tools` (add; not audited on old site).

---

## 9. Non-functional requirements & acceptance checklist

**Performance (Lighthouse desktop+mobile, PSI):**
- [ ] FCP < 1.0s desktop / < 1.8s mobile; LCP < 2.5s; CLS < 0.1; TBT < 200ms; scores ≥ 90 in all four categories.
- [ ] Content visible with JavaScript disabled (view-source shows full copy).
- [ ] No render-blocking third-party scripts; analytics loaded `defer`/after-interactive.
- [ ] Fonts: Nunito subsets self-hosted, `font-display: swap`, preload the latin-400/700 woff2 only.
- [ ] Hashed assets `immutable, max-age=31536000`; HTML short-cache.
- [ ] Image/SVG icons inlined or served from same origin; no layout shift from icons.

**SEO:**
- [ ] All 37 URLs return 200 with identical paths to §3; sitemap + robots deployed; canonical on every page.
- [ ] Titles/descriptions exactly per §5; one H1 per page; heading hierarchy logical.
- [ ] JSON-LD per §5.1 passes Rich Results test; breadcrumbs visible + structured.
- [ ] Internal linking preserved: homepage → tools/categories/guides; tool pages ↔ categories; guides → related tools; footer links.
- [ ] Cloudflare (if kept): PSI/Lighthouse and Googlebot never challenged; verify with live PSI run post-launch.
- [ ] Google Search Console: resubmit sitemap after launch; monitor Coverage.

**Accessibility:** pinch-zoom allowed; focus-visible rings (3px `--color-spark-blue`); aria-labels on icon buttons (present today: "clear input", "download", "processing queue", "SavePop home", "Main navigation", "Breadcrumb"); `prefers-reduced-motion` honored; color contrast AA (check `--color-pencil-gray` on white ≥ 4.5:1 for body text).

---

## 10. Asset inventory

| Asset | Path | Notes |
|---|---|---|
| Logo (SVG) | `/icons/savepop.svg` | Source in brand book §3 — green rounded square + white S + blue/green "pop" bubbles |
| App icons | `/icons/savepop-180.png`, `-192.png`, `-512.png` | 512 is `any maskable`; also og:image |
| Service icons | `/icons/services/{youtube,facebook,instagram,tiktok,x,soundcloud,reddit,twitch,vimeo,pinterest,snapchat,bluesky,bilibili,dailymotion,loom,newgrounds,odnoklassniki,rutube,streamable,tumblr,vk}.svg` | per-platform brand marks |
| Mascot images | `/meowbalt/{smile,error,question,think}.png` | **legacy third-party mascot — must be replaced with an original SavePop mascot (or removed)** (used in error dialogs, remux, empty queue) |
| Fonts | Nunito 400/500/600/700 woff2 (latin, latin-ext, cyrillic, cyrillic-ext, vietnamese subsets) + Noto Sans Mono (legacy font file carries an upstream project name — rename to a neutral SavePop filename) | self-hosted |
| UI icon set | Tabler Icons (stroke 2px) | download, tools (hammer+wrench), book-2, repeat, settings, info-circle, link, x, loader-2, check, arrow-down |

---

## 11. Ready-to-paste build brief (for the AI model)

> Build a production-ready SEO-first website for **SavePop** (savepop.online) on Node.js (recommend Next.js App Router, TypeScript). Recreate every URL, template, and piece of content exactly as specified in `savepop-rebuild-spec.md` §3–§7, apply the design system in `savepop-brand-book.md`, and satisfy every acceptance criterion in §9. Hard constraints: (1) every page fully server-rendered and readable without JavaScript — never gate page visibility on hydration; (2) exact titles/descriptions/JSON-LD from §5; (3) downloader UI is a hydrated island backed by the SavePop processing API at `/api` (mock the API client behind an interface so the real instance URL can be configured by env var); (4) static pre-rendering for all 37 marketing URLs; (5) Lighthouse ≥ 90 on all categories, CLS < 0.1; (6) viewport meta without maximum-scale; (7) hashed-asset immutable caching. Deliver: complete repo, sitemap/robots generation, PWA manifest, and a README covering env config (PROCESSING_INSTANCE_URL), build, and deploy.

*End of specification.*
