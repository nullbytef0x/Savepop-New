# SavePop

A fast, private and ad-free media downloader for public videos, audio and photos — the
production rebuild of **savepop.online** specified in `savepop-rebuild-spec.md` and
`savepop-brand-book.md`.

- **Framework:** Next.js 15 (App Router, TypeScript), Node.js 22
- **Engine:** [yt-dlp](https://github.com/yt-dlp/yt-dlp) + ffmpeg behind a same-origin `/api`
- **Rendering:** every one of the 37 marketing/content URLs is statically pre-rendered.
  First paint never depends on JavaScript — the downloader is a small hydrated island
  inside otherwise static pages (fixes the legacy site's NO_FCP failure).

## Quick start (Docker — recommended)

```bash
docker compose up -d --build
# → http://localhost:3000
```

The image bundles Node 22, ffmpeg, python3 and yt-dlp **2026.12.06**, the latest
stable release checked on 9 December 2026. The version is pinned by the
`YTDLP_VERSION` build argument in `Dockerfile`, so regular rebuilds keep the same
yt-dlp version.
To upgrade, update that default to a newer release, then run:

```bash
docker compose up -d --build
docker compose exec -T savepop yt-dlp --version
```

Changing the version invalidates Docker's yt-dlp installation cache. For a temporary
version override, use `docker compose build --build-arg YTDLP_VERSION=<version>`
followed by `docker compose up -d`.

## Local development

```bash
npm install
npm run dev        # needs yt-dlp + ffmpeg on PATH for the downloader API
```

Marketing pages work without yt-dlp; only `/api/*` needs it.

## Configuration (env vars)

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_ORIGIN` | `https://savepop.online` | Canonical origin baked into metadata, sitemap, JSON-LD (build-time) |
| `NEXT_PUBLIC_PROCESSING_API` | `/api` | Processing instance base URL used by the client (build-time) |
| `YTDLP_PATH` | `yt-dlp` | yt-dlp binary |
| `YTDLP_PLUGIN_DIR` | `./yt-dlp-plugins` | Bundled extractor fixes; resolved from the app working directory |
| `YOUTUBE_PROXY_URL` | unset | Optional private outbound proxy for YouTube metadata and media; HTTP(S) or SOCKS5 URL. See the [VPS setup guide](docs/vps-youtube-troubleshooting.md). |
| `YTDLP_COOKIES_FILE` | `/secrets/cookies.txt` | Operator cookies.txt for sources that challenge server IPs (see below); empty disables |
| `FFMPEG_PATH` | `ffmpeg` | ffmpeg binary; pass an **absolute** path to pin it for yt-dlp |
| `SAVEPOP_TMP` | `$TMPDIR/savepop-jobs` | Where prepared files are staged (tmpfs in Docker) |
| `MAX_FILESIZE` | `4G` | yt-dlp per-format size cap |
| `DOWNLOAD_TIMEOUT_MS` | `600000` | Hard kill for one preparation |
| `MAX_CONCURRENT_JOBS` | `4` | Parallel preparations before returning 429 |
| `JOB_TTL_MS` | `900000` | Prepared-file lifetime before cleanup |
| `MAX_PLAYLIST_ENTRIES` | `300` | Playlist analysis cap |

### YouTube "Sign in to confirm you're not a bot"

When YouTube challenges the server's IP, install account cookies: export a
Netscape-format `cookies.txt` (throwaway account, private browser window —
full steps in [secrets/README.md](secrets/README.md)) and drop it at
`secrets/cookies.txt`. docker-compose mounts that folder read-only at
`/secrets`; the file is picked up on the next request with no restart, and
`GET /api/status` reports `"cookies": true`. Each yt-dlp run uses a private
temp copy of the jar, so the original is never modified and concurrent jobs
cannot corrupt it. Failing YouTube requests surface the dedicated
`BOT_CHECK` error until cookies are installed or refreshed. Cookies combine
with `YOUTUBE_PROXY_URL` when both are configured.

## Architecture

```
src/app                  routes (App Router)
  ├ page.tsx             homepage (7 content sections, FAQ JSON-LD)
  ├ tools/[slug]         24 tool pages from src/lib/tools.ts (SSG)
  ├ tools/…-downloaders  2 category pages
  ├ guides/[slug]        4 articles from src/lib/guides.ts (Article JSON-LD)
  ├ remux                on-device remux (ffmpeg.wasm from /public/vendor)
  ├ about/[tab]          general | privacy | terms
  ├ settings/[tab]       9 tabs, localStorage-backed, noindex
  ├ api/status           engine health (yt-dlp + ffmpeg)
  ├ api/prepare          POST {url, mode, …} → runs yt-dlp → {files:[{token…}]}
  │                      multi-item posts → {kind:"picker", entries} for the picker dialog
  ├ api/playlist         POST {url} → flat playlist entries for selective download
  └ api/file/[token]     one-shot streaming of a prepared file (15 min TTL)
src/server/ytdlp.ts      engine wrapper: format selection, error mapping, SSRF guard
src/lib/tools.ts         all 24 tools' copy (titles, steps, FAQs — spec §5/§7 verbatim)
scripts/verify-seo.mjs   asserts exact titles/descriptions/H1/JSON-LD on all 37 URLs
scripts/test-platforms.mjs  sequential real downloads, URL variants, output-stream checks
scripts/platform-samples.mjs  public media fixtures for all 24 tools
yt-dlp-plugins/savepop      Newgrounds audio and Yappy video extractor fixes
```

**Download flow:** the client POSTs `/api/prepare`; the server probes the link
(picker detection), runs yt-dlp into a per-job temp dir (merging/extracting via ffmpeg),
registers each produced file under a random token and responds; the client then streams
`/api/file/<token>` through the browser's native download UI. The playlist tool prepares
items sequentially, fetches them with progress and packages an **uncompressed ZIP**
client-side (fflate). `/remux` never uploads anything — ffmpeg.wasm runs locally.

## Verification

```bash
node scripts/verify-seo.mjs http://localhost:3000        # 37 URLs × meta/H1/JSON-LD
node scripts/test-platforms.mjs http://localhost:3000    # real downloads + ffprobe verification
node scripts/test-platforms.mjs --only=youtube-video-downloader,streamable-video-downloader
node scripts/test-platforms.mjs --case=short-link --report=tmp/short-links.json
docker compose exec -T savepop /opt/ytdlp/bin/python < scripts/test-extractors.py
```

The live checks require `ffprobe` on the test runner's PATH. They fetch the complete
prepared file, verify its transfer size, inspect its codecs and duration, and check
that Audio and Mute contain the expected streams. Playlist checks download two
selected entries. Results are saved after each case to `tmp/platform-results.json`.
Use `--samples=path/to/fixtures.json` for fresh public links; each fixture specifies
`slug`, `variant`, `url`, and optionally `mode`, `expect`, and `options`.

Public samples can expire, become restricted, or change delivery. A successful test
confirms that particular URL and output mode at the recorded time. The bundled
plugins support Newgrounds' current `audio/load` endpoint and Yappy's `videoLinks`
schema; keep them alongside the app when running outside Docker.

See [the download verification report](docs/download-verification.md) for dated
URL-by-URL results, Safari coverage, and observed source-access limitations.

## Asset pipeline (outputs committed)

```bash
node scripts/fetch-fonts.mjs    # self-hosted Nunito subsets → public/fonts + src/app/fonts.css
node scripts/build-assets.mjs   # PNG icons, favicon.ico, 21 service SVGs, ffmpeg.wasm vendor
```

## Deploy notes

If YouTube works locally but fails on a VPS, see
[VPS YouTube troubleshooting](docs/vps-youtube-troubleshooting.md). Playlist
analysis and engine health can succeed while YouTube challenges video requests
from the server.

- Serve behind any reverse proxy; gzip is on, add brotli at the proxy if available.
- Hashed assets (`/_next/static`, `/fonts`, `/icons`, `/mascot`, `/vendor`) ship
  `Cache-Control: public, max-age=31536000, immutable`; HTML stays short-cached (ETag).
- If Cloudflare fronts the site, allowlist verified bots and the `Chrome-Lighthouse` UA
  for documents and `/_next/*` (spec §2.2), then confirm with a live PageSpeed run.
- After launch: resubmit `https://savepop.online/sitemap.xml` in Search Console.
- `/api` is robots-disallowed and rate-limited by `MAX_CONCURRENT_JOBS`; for a public
  deployment consider an upstream rate limiter as well.

## Responsible use

SavePop is for **publicly accessible media only**. It refuses private/DRM content, asks
for no credentials, and shows the responsibility line site-wide: *only download content
you have permission to save.* SavePop is not affiliated with the platforms it supports.
