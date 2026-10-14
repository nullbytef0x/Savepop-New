/** Sequential, real-download checks. Requires a running app and ffprobe on PATH.
 * node scripts/test-platforms.mjs [baseUrl] [--only=slug,...] [--case=variant,...]
 *   [--samples=fixtures.json] [--report=tmp/platform-results.json]
 * Fixtures may be supplied for expiring share/story URLs. No mocked network calls.
 */
import { execFile } from "node:child_process";
import { createWriteStream } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
import http from "node:http";
import https from "node:https";
import { SAMPLES } from "./platform-samples.mjs";

const exec = promisify(execFile);
const arg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const BASE = process.argv.find(a => /^https?:/.test(a)) ?? "http://localhost:3000";
const only = arg("only")?.split(",");
const cases = arg("case")?.split(",");
const reportPath = arg("report") ?? "tmp/platform-results.json";
const fixtures = arg("samples") ? JSON.parse(await readFile(arg("samples"), "utf8")) : SAMPLES;
const samples = fixtures.filter(s => (!only || only.includes(s.slug)) && (!cases || cases.includes(s.variant)));
if (!samples.length) throw new Error("No matching test cases");
await exec(process.env.FFPROBE_PATH ?? "ffprobe", ["-version"]);
const health = await fetch(`${BASE}/api/status`, { signal: AbortSignal.timeout(15000) }).then(r => r.json());
if (!health.ok || !health.ffmpeg) throw new Error(`Processing engine unavailable: ${JSON.stringify(health)}`);
const report = { startedAt: new Date().toISOString(), base: BASE, health, results: [] };
await mkdir(path.dirname(reportPath), { recursive: true });
const dir = await mkdtemp(path.join(os.tmpdir(), "savepop-verification-"));

async function post(endpoint, body) {
  // Node fetch has an independent five-minute headers timeout. Preparation
  // can legitimately take longer; use the same explicit deadline throughout.
  const data = await new Promise((resolve, reject) => {
    const url = new URL(`${BASE}/api/${endpoint}`);
    const payload = JSON.stringify(body);
    const req = (url.protocol === "https:" ? https : http).request(url, {
      method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) },
    }, res => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", chunk => { text += chunk; });
      res.on("error", reject);
      res.on("end", () => {
        try {
          const parsed = JSON.parse(text);
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`${parsed?.error?.code ?? res.statusCode}: ${parsed?.error?.message ?? "API failed"}`));
          } else resolve(parsed);
        } catch (e) { reject(e); }
      });
    });
    const timer = setTimeout(() => req.destroy(new Error("API request timed out after 660 seconds")), 660000);
    req.on("close", () => clearTimeout(timer));
    req.on("error", reject);
    req.end(payload);
  });
  return data;
}

function downloadOptions(sample, url = sample.url) {
  return {
    url, mode: sample.mode ?? "auto", videoQuality: "360", videoCodec: "h264",
    videoContainer: "auto", audioFormat: "mp3", audioBitrate: "128",
    mp3Override: !!sample.mp3, embedMetadata: true, filenameStyle: "pretty",
    ...sample.options,
  };
}

async function download(sample, url) {
  const options = downloadOptions(sample, url);
  let prep = await post("prepare", options);
  let pickerCount;
  if (prep.kind === "picker") {
    pickerCount = prep.entries.length;
    if (!pickerCount) throw new Error("Empty picker");
    prep = await post("prepare", { ...options, item: sample.item ?? 1 });
  }
  if (prep.kind !== "files" || !prep.files?.length) throw new Error("No prepared files");
  const files = [];
  for (const [index, file] of prep.files.entries()) {
    const res = await fetch(`${BASE}/api/file/${file.token}`, { signal: AbortSignal.timeout(180000) });
    if (!res.ok || !res.body) throw new Error(`File transfer failed: ${res.status}`);
    if (!res.headers.get("content-disposition")?.startsWith("attachment;")) throw new Error("Missing attachment header");
    if (res.headers.get("content-type") !== file.mime) throw new Error("Incorrect Content-Type");
    const target = path.join(dir, `${index}${path.extname(file.filename)}`);
    let bytes = 0;
    const stream = Readable.fromWeb(res.body);
    stream.on("data", chunk => { bytes += chunk.length; });
    await pipeline(stream, createWriteStream(target));
    if (!bytes || bytes !== file.size || bytes !== Number(res.headers.get("content-length"))) {
      throw new Error(`Incomplete file: ${bytes}/${file.size} bytes`);
    }
    if (/^(video|audio)\//.test(file.mime)) {
      const { stdout } = await exec(process.env.FFPROBE_PATH ?? "ffprobe", [
        "-v", "error", "-show_entries", "format=duration,format_name:stream=codec_type,codec_name,width,height,duration",
        "-of", "json", target,
      ], { timeout: 30000 });
      const media = JSON.parse(stdout);
      const video = media.streams?.filter(s => s.codec_type === "video") ?? [];
      const audio = media.streams?.filter(s => s.codec_type === "audio") ?? [];
      if (!(Number(media.format?.duration) > 0)) throw new Error("File has no playable duration");
      const expected = sample.expect ?? (sample.mode === "audio" ? "audio" : "video");
      if ((expected === "video" || expected === "mute") && !video.length) throw new Error("Missing video stream");
      if (expected === "audio" && (!audio.length || video.length)) throw new Error("Audio mode did not produce audio-only media");
      if (expected === "mute" && audio.length) throw new Error("MUTE_HAS_AUDIO: Muted download still contains an audio stream");
      if (sample.mp3 && (path.extname(file.filename) !== ".mp3" || audio[0]?.codec_name !== "mp3")) throw new Error("MP3 tool did not produce MP3");
      files.push({ filename: file.filename, bytes, mime: file.mime, ...media });
    } else if (!/\.(srt|vtt)$/.test(file.filename)) {
      throw new Error(`Unexpected output: ${file.mime}`);
    }
    await rm(target);
  }
  if (!files.length) throw new Error("No playable media files");
  // A single selection must never return separate, unmerged audio/video tracks.
  if (files.length !== 1) throw new Error(`Expected one finished media file, received ${files.length}`);
  return { files, pickerCount };
}

try {
  for (const sample of samples) {
    const start = Date.now();
    process.stdout.write(`${sample.slug} [${sample.variant}] ... `);
    const result = {
      slug: sample.slug, variant: sample.variant, url: sample.url, mode: sample.mode ?? "auto",
      startedAt: new Date(start).toISOString(), requestedOptions: downloadOptions(sample),
    };
    try {
      const page = await fetch(`${BASE}/tools/${sample.slug}`, { signal: AbortSignal.timeout(30000) });
      if (!page.ok) throw new Error(`Tool page: HTTP ${page.status}`);
      const html = await page.text();
      if (!html.includes('name="') && !html.includes("workbench")) throw new Error("Tool page is empty");
      if (sample.playlist) {
        const playlist = await post("playlist", { url: sample.url });
        if (!playlist.entries?.length) throw new Error("Empty playlist");
        result.playlistCount = playlist.entries.length;
        // Exercise two separately selected entries, not just playlist metadata.
        result.items = [];
        for (const entry of playlist.entries.slice(0, 2)) result.items.push(await download(sample, entry.url));
      } else Object.assign(result, await download(sample, sample.url));
      if (sample.expectedError) throw new Error(`Expected ${sample.expectedError}, but the API returned a file`);
      result.ok = true;
      console.log(`PASS (${((Date.now() - start) / 1000).toFixed(1)}s)`);
    } catch (e) {
      result.error = e.message ?? String(e);
      result.ok = !!sample.expectedError && result.error.startsWith(`${sample.expectedError}:`);
      result.expectedError = sample.expectedError;
      console.log(`${result.ok ? "PASS (expected rejection)" : "FAIL"} ${result.error}`);
    }
    result.seconds = (Date.now() - start) / 1000;
    report.results.push(result);
    await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
report.finishedAt = new Date().toISOString();
await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");
const passed = report.results.filter(r => r.ok).length;
console.log(`\n${passed}/${report.results.length} URL/mode cases passed. Report: ${reportPath}`);
process.exitCode = passed === report.results.length ? 0 : 1;
