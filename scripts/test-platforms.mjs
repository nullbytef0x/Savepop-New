/**
 * Tool-by-tool functional check: exercises the live /api against one sample
 * public URL per supported platform (yt-dlp engine underneath).
 *
 * For each entry: POST /api/prepare (quality capped at 360p to keep tests
 * small), then GET the prepared file and count the bytes. The playlist tool is
 * checked via /api/playlist analysis + one item download.
 *
 * Usage: node scripts/test-platforms.mjs [baseUrl] [--only=slug,slug]
 */

const BASE = process.argv[2]?.startsWith("http") ? process.argv[2] : "http://localhost:3000";
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");

const SAMPLES = [
  { slug: "youtube-video-downloader", mode: "auto", url: "https://www.youtube.com/watch?v=jNQXAC9IVRw" },
  { slug: "youtube-to-mp3", mode: "audio", url: "https://www.youtube.com/watch?v=jNQXAC9IVRw", mp3: true },
  { slug: "youtube-playlist-downloader", playlist: true, url: "https://www.youtube.com/playlist?list=PL59FEE129ADFF2B12" },
  { slug: "facebook-video-downloader", mode: "auto", url: "https://www.facebook.com/facebook/videos/10153231379946729/" },
  { slug: "instagram-video-downloader", mode: "auto", url: "https://www.instagram.com/reel/DWm0UOZgVVf/" },
  { slug: "tiktok-video-downloader", mode: "auto", url: "https://www.tiktok.com/@scout2015/video/6718335390845095173" },
  { slug: "twitter-video-downloader", mode: "auto", url: "https://x.com/SpaceX/status/1732824684683784516" },
  { slug: "reddit-video-downloader", mode: "auto", url: "https://www.reddit.com/r/videos/comments/6rrwyj/that_small_heart_attack/" },
  { slug: "twitch-clip-downloader", mode: "auto", url: "https://clips.twitch.tv/FaintLightGullWholeWheat" },
  { slug: "vimeo-video-downloader", mode: "auto", url: "https://vimeo.com/1084537" },
  { slug: "pinterest-video-downloader", mode: "auto", url: "https://www.pinterest.com/pin/344173596552840227/" },
  { slug: "snapchat-video-downloader", mode: "auto", url: "https://www.snapchat.com/@urochester/spotlight/W7_EDlXWTBiXAEEniNoMPwAAYZ3dib3V4ZGRwAZtFRxp-AZtFRxpHAAAAAQ" },
  { slug: "bluesky-video-downloader", mode: "auto", url: "https://bsky.app/profile/bsky.app/post/3lg5g64vptc23" },
  { slug: "bilibili-video-downloader", mode: "auto", url: "https://www.bilibili.com/video/BV1G94y1v7VX" },
  { slug: "dailymotion-video-downloader", mode: "auto", url: "https://www.dailymotion.com/video/x9wrb0g" },
  { slug: "loom-video-downloader", mode: "auto", url: "https://www.loom.com/share/43d05f362f734614a2e81b4694a3a523" },
  { slug: "newgrounds-downloader", mode: "auto", url: "https://www.newgrounds.com/audio/listen/549479" },
  { slug: "okru-video-downloader", mode: "auto", url: "https://ok.ru/video/1977834146394" },
  { slug: "rutube-video-downloader", mode: "auto", url: "https://rutube.ru/video/befe3c59a7f7ed9f99fb98eb27b69f12/" },
  { slug: "soundcloud-downloader", mode: "audio", url: "https://soundcloud.com/forss/flickermood" },
  { slug: "streamable-video-downloader", mode: "auto", url: "https://streamable.com/moo" },
  { slug: "tumblr-video-downloader", mode: "auto", url: "https://www.tumblr.com/catasters/773242233446154240" },
  { slug: "vk-video-downloader", mode: "auto", url: "https://vk.com/video-220754053_456242564" },
];

const results = [];

async function drain(token) {
  const res = await fetch(`${BASE}/api/file/${token}`);
  if (!res.ok) throw new Error(`file fetch ${res.status}`);
  let bytes = 0;
  for await (const chunk of res.body) bytes += chunk.length;
  return bytes;
}

async function prepare(url, mode, mp3) {
  const res = await fetch(`${BASE}/api/prepare`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url,
      mode,
      videoQuality: "360",
      videoCodec: "h264",
      videoContainer: "auto",
      audioFormat: "mp3",
      audioBitrate: "128",
      mp3Override: !!mp3,
      embedMetadata: true,
      filenameStyle: "pretty",
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${data?.error?.code}: ${data?.error?.message}`);
  return data;
}

for (const sample of SAMPLES) {
  if (only && !only.includes(sample.slug)) continue;
  const started = Date.now();
  process.stdout.write(`${sample.slug.padEnd(32)} `);
  try {
    if (sample.playlist) {
      const res = await fetch(`${BASE}/api/playlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: sample.url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(`${data?.error?.code}: ${data?.error?.message}`);
      const first = data.entries[0];
      const prep = await prepare(first.url, "auto");
      if (prep.kind !== "files") throw new Error("unexpected picker");
      const bytes = await drain(prep.files[0].token);
      const secs = ((Date.now() - started) / 1000).toFixed(1);
      console.log(`PASS  analyzed ${data.entries.length} entries; item 1 "${prep.files[0].filename}" ${(bytes / 1024 / 1024).toFixed(2)} MB in ${secs}s`);
      results.push({ slug: sample.slug, ok: true });
      continue;
    }
    let prep = await prepare(sample.url, sample.mode, sample.mp3);
    if (prep.kind === "picker") {
      prep = await fetch(`${BASE}/api/prepare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: sample.url, mode: sample.mode, videoQuality: "360", item: 1 }),
      }).then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(`${d?.error?.code}: ${d?.error?.message}`);
        return d;
      });
    }
    const file = prep.files[0];
    const bytes = await drain(file.token);
    if (!bytes) throw new Error("zero bytes");
    const secs = ((Date.now() - started) / 1000).toFixed(1);
    console.log(`PASS  "${file.filename}" ${(bytes / 1024 / 1024).toFixed(2)} MB in ${secs}s`);
    results.push({ slug: sample.slug, ok: true });
  } catch (e) {
    console.log(`FAIL  ${e.message ?? e}`);
    results.push({ slug: sample.slug, ok: false, error: String(e.message ?? e) });
  }
}

const passed = results.filter((r) => r.ok).length;
console.log(`\n${passed}/${results.length} platform tools passed`);
process.exit(passed === results.length ? 0 : 1);
