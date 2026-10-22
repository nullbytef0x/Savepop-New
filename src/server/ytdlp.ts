import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { copyFile, mkdir, readdir, rename, stat, unlink } from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import { promisify } from "node:util";
import {
  DOWNLOAD_TIMEOUT_MS,
  FFMPEG_PATH,
  JOBS_DIR,
  MAX_FILESIZE,
  MAX_PLAYLIST_ENTRIES,
  PROBE_TIMEOUT_MS,
  YTDLP_COOKIES_FILE,
  YTDLP_PATH,
  YTDLP_PLUGIN_DIR,
  YOUTUBE_PROXY_URL,
} from "./env";
import { newJobDir, registerFile, discardDir, type JobFile } from "./jobs";

const execFileAsync = promisify(execFile);

export class ProcessingError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status = 422) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

/* ------------------------------ URL hygiene ------------------------------ */

const PRIVATE_V4 =
  /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;

export function assertPublicHttpUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new ProcessingError("BAD_URL", "That does not look like a valid link. Paste the full public URL.", 400);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ProcessingError("BAD_URL", "Only http and https links are supported.", 400);
  }
  if (raw.length > 512) {
    throw new ProcessingError("BAD_URL", "The link is too long.", 400);
  }
  const host = url.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    (net.isIPv4(host) && PRIVATE_V4.test(host)) ||
    net.isIPv6(host.replace(/^\[|\]$/g, ""))
  ) {
    throw new ProcessingError("BAD_URL", "This address cannot be processed.", 400);
  }
  return url;
}

/**
 * Site-specific URL normalization. Vimeo's page URLs require an account in
 * current yt-dlp; the public player endpoint exposes the same public formats
 * (the tool page documents "Vimeo player links" support).
 */
export function normalizeSourceUrl(raw: string): string {
  const url = new URL(raw.trim());
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host === "vimeo.com") {
    const m = url.pathname.match(/^\/(\d+)(?:\/([a-f0-9]+))?\/?$/);
    if (m) {
      const player = new URL(`https://player.vimeo.com/video/${m[1]}`);
      // Unlisted links carry their access hash as a path segment or ?h=.
      const hash = m[2] ?? url.searchParams.get("h");
      if (hash) player.searchParams.set("h", hash);
      return player.toString();
    }
  }
  return raw.trim();
}

/** Only the server operator can configure this; request options never supply it. */
export function youtubeProxyArgs(target: string, configuredProxy = YOUTUBE_PROXY_URL): string[] {
  const value = configuredProxy?.trim();
  if (!value) return [];

  const host = new URL(target).hostname.toLowerCase();
  const isYouTube = host === "youtu.be" || ["youtube.com", "youtube-nocookie.com"].some(
    domain => host === domain || host.endsWith(`.${domain}`),
  );
  if (!isYouTube) return [];

  let proxy: URL;
  try {
    proxy = new URL(value);
    if (
      !["http:", "https:", "socks5:", "socks5h:"].includes(proxy.protocol) ||
      !proxy.hostname ||
      (proxy.pathname !== "" && proxy.pathname !== "/") ||
      proxy.search || proxy.hash || /[?#\s\u0000-\u001f\u007f]/.test(value)
    ) throw new Error("Invalid proxy configuration");
  } catch {
    // Never include the configured value: proxy URLs may contain credentials.
    throw new ProcessingError(
      "PROXY_CONFIG",
      "The YouTube proxy setting on this server is invalid. The instance operator needs to check its configuration.",
      503,
    );
  }

  // Isolate the configured route from system/user yt-dlp configuration. Both
  // metadata and media requests must use the same egress, with no direct retry.
  return ["--ignore-config", "--proxy", proxy.href];
}

/**
 * Per-host extractor tweaks. Some sources (e.g. Tumblr) TLS-fingerprint plain
 * clients; impersonate a browser there. Not applied globally to keep
 * YouTube's challenge flow on its native transport.
 */
function hostExtraArgs(target: string): string[] {
  const args = youtubeProxyArgs(target);
  const host = new URL(target).hostname.replace(/^www\./, "").toLowerCase();
  if (["tumblr.com", "bilibili.com", "bilibili.tv", "biliintl.com", "b23.tv", "newgrounds.com", "tiktok.com", "on.soundcloud.com"].some(
    domain => host === domain || host.endsWith(`.${domain}`),
  )) args.push("--impersonate", "chrome");
  return args;
}

/* ------------------------------ yt-dlp core ------------------------------ */

const BASE_ARGS = [
  "--plugin-dirs",
  YTDLP_PLUGIN_DIR,
  "--no-warnings",
  "--no-progress",
  "--abort-on-unavailable-fragments",
  "--socket-timeout",
  "20",
  "--retries",
  "2",
  // Use Node (present in the runtime image) for YouTube's JS challenges.
  "--js-runtimes",
  "node",
];

/**
 * Operator cookies (secrets/cookies.txt). Each invocation gets its own copy:
 * yt-dlp rewrites the jar on exit with rotated session cookies, so sharing
 * one file across concurrent jobs would corrupt it — and the copy keeps the
 * operator's original untouched and compatible with a read-only mount.
 */
async function cookieJar(): Promise<{ args: string[]; cleanup: () => Promise<void> }> {
  const none = { args: [], cleanup: async () => {} };
  if (!YTDLP_COOKIES_FILE) return none;
  const copy = path.join(JOBS_DIR, `.cookies-${randomBytes(8).toString("hex")}.txt`);
  try {
    await mkdir(JOBS_DIR, { recursive: true });
    await copyFile(YTDLP_COOKIES_FILE, copy);
  } catch {
    // No cookies file installed — run without one.
    return none;
  }
  return {
    args: ["--cookies", copy],
    cleanup: () => unlink(copy).catch(() => {}),
  };
}

export async function cookiesInstalled(): Promise<boolean> {
  if (!YTDLP_COOKIES_FILE) return false;
  try {
    return (await stat(YTDLP_COOKIES_FILE)).isFile();
  } catch {
    return false;
  }
}

async function runYtdlp(args: string[], timeoutMs: number, stage: "probe" | "download"): Promise<string> {
  const jar = await cookieJar();
  try {
    const { stdout } = await execFileAsync(
      YTDLP_PATH,
      [...BASE_ARGS, ...jar.args, ...args],
      {
        timeout: timeoutMs,
        maxBuffer: 256 * 1024 * 1024,
        killSignal: "SIGKILL",
      },
    );
    return stdout;
  } catch (e) {
    const error = toProcessingError(e);
    // Log only our classification, never source URLs, command args or stderr.
    console.warn("[savepop-processing]", { stage, code: error.code });
    throw error;
  } finally {
    await jar.cleanup();
  }
}

export function toProcessingError(e: unknown): ProcessingError {
  const err = (e ?? {}) as { code?: string | number; syscall?: string; killed?: boolean; signal?: string; stderr?: string; message?: string };
  if (err.killed || err.signal === "SIGKILL") {
    return new ProcessingError(
      "TIMEOUT",
      "Processing took too long and was stopped. Try a shorter video or a lower quality.",
      504,
    );
  }
  const stderr = (err.stderr ?? err.message ?? "").toString();
  // Keep every error line: yt-dlp may follow a specific source rejection with
  // a generic final error. Warnings about optional formats are not failures.
  const lines = stderr.split("\n");
  const errorLines = lines.filter((line) => /\bERROR\b/.test(line));
  const diagnostic = (errorLines.length ? errorLines : lines.filter((line) => !/^\s*WARNING\b/.test(line))).join("\n");

  if (err.code === "ENOENT" && err.syscall?.startsWith("spawn")) {
    return new ProcessingError(
      "ENGINE_UNAVAILABLE",
      "A required processing program is missing from this server. The instance operator needs to check its installation.",
      503,
    );
  }
  if (err.code === "ENOSPC" || err.code === "EDQUOT" || /No space left on device|disk quota exceeded/i.test(diagnostic)) {
    return new ProcessingError(
      "STORAGE_FULL",
      "The processing server is out of temporary storage. Try again later.",
      503,
    );
  }
  if (/ff(?:mpeg|probe)(?: and ff(?:mpeg|probe))? (?:not found|is not installed)/i.test(diagnostic)) {
    return new ProcessingError(
      "ENGINE_UNAVAILABLE",
      "This server is missing FFmpeg or FFprobe, which is required to prepare this file. The instance operator needs to check its installation.",
      503,
    );
  }
  if (/No supported JavaScript runtime could be found|JavaScript runtime[^\n]*(?:not found|not installed|not available)/i.test(diagnostic)) {
    return new ProcessingError(
      "ENGINE_UNAVAILABLE",
      "This server is missing a supported JavaScript runtime required to process the source. The instance operator needs to check its installation.",
      503,
    );
  }

  const rules: [RegExp, string, string, number?][] = [
    // These challenges often say "sign in" or "account" even for public
    // videos, so identify them before the genuine login/private-media cases.
    [/confirm (?:that )?you(?:['’]re| are) not a bot|automated (?:requests|traffic)|(?:captcha|bot|anti[- ]bot) (?:check|challenge)|PO[ _-]?Token[^\n]*(?:required|not provided|missing)|(?:requires?|missing)[^\n]*PO[ _-]?Token/i, "BOT_CHECK", "The source is blocking automated requests from this processing server. The instance operator needs to check its access to the source."],
    [/\b(?:ProxyError|Socks[45]Error)\b|proxy authentication required|HTTP(?: Error)?\s+407\b|Tunnel connection failed|(?:Could not|Couldn't|Cannot|Unable to|Failed to) (?:resolve|connect to) (?:the )?proxy\b/i, "PROXY_UNAVAILABLE", "This server could not connect or authenticate to its configured proxy. The instance operator needs to check the proxy connection.", 503],
    [/HTTP Error 429|rate.?limit/i, "RATE_LIMITED", "The source is rate-limiting the processing instance. Try again in a few minutes."],
    [/Could not resolve host|NameResolutionError|Temporary failure in name resolution|Name or service not known/i, "SOURCE_NETWORK", "The processing server could not resolve the source's address. Try again later."],
    [/read timed out|ReadTimeout|connection timed out/i, "SOURCE_NETWORK", "The source did not respond in time. Try again later."],
    [/bytes read, .*more expected|HTTP\/2 stream .*reset|connection reset|Remote end closed/i, "TRANSFER_FAILED", "The source interrupted the media transfer. Try again or choose a lower quality."],
    [/downloaded file is empty|Did not get any data blocks/i, "EMPTY_DOWNLOAD", "The source returned an empty media stream. Try again later."],
    [/unable to obtain file audio codec|does not contain any stream|no audio/i, "NO_AUDIO", "This media has no usable audio track. Choose Auto or Mute to download the video."],
    [/DRM protected/i, "DRM", "The media is DRM-protected and cannot be downloaded. SavePop does not bypass digital rights management."],
    [/age[- ]?restricted|age gate|confirm your age/i, "RESTRICTED", "The media is age-restricted and cannot be processed as public media."],
    [/confirm you.?re not a (ro)?bot|not a robot/i, "BOT_CHECK", "The source is challenging the processing instance with a robot check. The instance operator can resolve this by installing fresh account cookies for the instance."],
    [/Private video|This post is private|login required|not available without|sign in|account/i, "PRIVATE", "The media appears to be private or requires a login. SavePop supports publicly accessible media only."],
    [/geo.?restrict|not available from your location|not available in your country|region/i, "GEO", "The media is not available from the processing instance's region."],
    [/No video formats found|Unable to download video formats/i, "NO_FORMATS", "The source did not expose a usable media stream for this link. It may be region-restricted or require a login."],
    [/Unsupported URL|is not a valid URL|no suitable|Unable to extract/i, "UNSUPPORTED", "This link is not supported. Paste a direct public media URL from a supported platform."],
    [/copyright|removed|terminated|deleted|no longer available|unavailable/i, "UNAVAILABLE", "The media may be removed, restricted or temporarily unavailable. Confirm the URL opens publicly and try again later."],
    [/max-filesize|File is larger/i, "TOO_LARGE", "The file exceeds the size limit of this processing instance."],
    [/live event|live stream|is live|Premieres/i, "LIVE", "Live or upcoming streams cannot be downloaded. Try again after the stream has ended."],
    [/HTTP Error 403/i, "ACCESS_BLOCKED", "The source refused the request from the processing instance. The media may be region-restricted or behind the platform's bot protection. Retry later or from another instance."],
  ];
  for (const [re, code, message, status] of rules) {
    if (re.test(diagnostic)) return new ProcessingError(code, message, status);
  }
  return new ProcessingError(
    "PROCESSING",
    "The media could not be processed. The video may be private, restricted, removed, protected, or temporarily affected by a platform delivery change.",
  );
}

/* -------------------------------- metadata ------------------------------- */

interface RawEntry {
  id?: string;
  title?: string;
  duration?: number;
  url?: string;
  webpage_url?: string;
  thumbnails?: { url: string }[];
  thumbnail?: string;
}

interface RawInfo extends RawEntry {
  _type?: string;
  extractor_key?: string;
  entries?: RawEntry[];
  playlist_count?: number;
}

export async function probe(url: string, opts?: { noPlaylist?: boolean }): Promise<RawInfo> {
  assertPublicHttpUrl(url);
  const target = normalizeSourceUrl(url);
  const args = ["-J", "--flat-playlist", ...hostExtraArgs(target)];
  if (opts?.noPlaylist !== false) args.push("--no-playlist");
  args.push("--", target);
  const stdout = await runYtdlp(args, PROBE_TIMEOUT_MS, "probe");
  try {
    return JSON.parse(stdout) as RawInfo;
  } catch {
    throw new ProcessingError("PROCESSING", "The source returned an unreadable response.");
  }
}

export interface PlaylistResult {
  title: string;
  count: number;
  entries: { id: string; url: string; title: string; duration?: number; thumbnail?: string }[];
}

export async function analyzePlaylist(url: string): Promise<PlaylistResult> {
  const u = assertPublicHttpUrl(url);
  if (!u.searchParams.get("list") && !/\/playlist/.test(u.pathname)) {
    throw new ProcessingError(
      "NOT_PLAYLIST",
      "Use a YouTube URL that contains a playlist ID in the list parameter.",
      400,
    );
  }
  const info = await probe(url, { noPlaylist: false });
  const entries = (info.entries ?? []).slice(0, MAX_PLAYLIST_ENTRIES);
  if (!entries.length) {
    throw new ProcessingError("EMPTY", "No public videos were found in this playlist.");
  }
  return {
    title: info.title ?? "playlist",
    count: entries.length,
    entries: entries.map((e, i) => ({
      id: e.id ?? String(i),
      url: e.url ?? e.webpage_url ?? `https://www.youtube.com/watch?v=${e.id}`,
      title: e.title ?? `Video ${i + 1}`,
      duration: e.duration,
      thumbnail: e.thumbnails?.at(-1)?.url ?? e.thumbnail,
    })),
  };
}

/* -------------------------------- download ------------------------------- */

export interface DownloadOptions {
  mode: "auto" | "audio" | "mute";
  videoQuality?: string; // max | 2160 | ... | 360
  videoContainer?: string; // auto | mp4 | webm | mkv
  videoCodec?: string; // h264 | vp9 | av1
  audioFormat?: string; // mp3 | best | ogg | opus | wav
  audioBitrate?: string; // 320..96
  subtitles?: string; // none | embed | srt
  subtitleLang?: string;
  embedMetadata?: boolean;
  filenameStyle?: string; // pretty | classic | basic
  /** 1-based index when the link resolves to several media entries. */
  item?: number;
}

const MIME: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  webm: "video/webm",
  mkv: "video/x-matroska",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  opus: "audio/opus",
  wav: "audio/wav",
  flac: "audio/flac",
  aac: "audio/aac",
  srt: "application/x-subrip",
  vtt: "text/vtt",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  zip: "application/zip",
};

function mimeFor(file: string): string {
  const ext = path.extname(file).slice(1).toLowerCase();
  return MIME[ext] ?? "application/octet-stream";
}

function sortSpec(o: DownloadOptions): string {
  const parts: string[] = [];
  const q = o.videoQuality && o.videoQuality !== "max" ? `res:${o.videoQuality}` : "res";
  parts.push(q);
  const codec = { h264: "vcodec:h264", vp9: "vcodec:vp9", av1: "vcodec:av01" }[
    o.videoCodec ?? "h264"
  ];
  if (codec) parts.push(codec);
  return parts.join(",");
}

function containerFor(o: DownloadOptions): string {
  if (o.videoContainer && o.videoContainer !== "auto") return o.videoContainer;
  switch (o.videoCodec) {
    case "vp9":
      return "webm";
    case "av1":
      return "mkv";
    default:
      return "mp4";
  }
}

function formatSelector(mode: DownloadOptions["mode"], excluded: string[] = []): string {
  const filter = excluded.filter(id => /^[\w-]+$/.test(id))
    .map(id => `[format_id!=${id}]`).join("");
  if (mode === "audio") return `ba${filter}/b${filter}`;
  if (mode === "mute") return `bv${filter}/b${filter}`;
  return `bv*${filter}+ba${filter}/b${filter}`;
}

function outputTemplate(style: string | undefined, dir: string): string {
  const name =
    style === "basic"
      ? "%(id)s.%(ext)s"
      : style === "classic"
        ? "%(title).170B [%(id)s].%(ext)s"
        : "%(title).180B.%(ext)s"; // pretty (default)
  return path.join(dir, name);
}

export interface PreparedResult {
  title: string;
  files: JobFile[];
}

export interface PickerResult {
  title: string;
  entries: { index: number; title: string; duration?: number; thumbnail?: string }[];
}

export async function prepare(
  url: string,
  o: DownloadOptions,
): Promise<PreparedResult | PickerResult> {
  assertPublicHttpUrl(url);
  const target = normalizeSourceUrl(url);

  // Step 1: cheap metadata pass — picker detection + title.
  const info = await probe(url);
  const entries = info.entries ?? [];
  if (entries.length > 1 && !o.item) {
    return {
      title: info.title ?? "media",
      entries: entries.slice(0, 24).map((e, i) => ({
        index: i + 1,
        title: e.title ?? `Item ${i + 1}`,
        duration: e.duration,
        thumbnail: e.thumbnails?.at(-1)?.url ?? e.thumbnail,
      })),
    };
  }

  // Step 2: real download into a fresh job dir.
  const dir = await newJobDir();
  const args: string[] = [
    "--max-filesize",
    MAX_FILESIZE,
    "-N",
    "4",
    "-o",
    outputTemplate(o.filenameStyle, dir),
  ];
  // Only pin ffmpeg when explicitly configured; a bare command name would be
  // misread by yt-dlp as a filesystem path.
  if (process.env.FFMPEG_PATH && path.isAbsolute(process.env.FFMPEG_PATH)) {
    args.push("--ffmpeg-location", process.env.FFMPEG_PATH);
  }

  if (o.item) args.push("--playlist-items", String(o.item), "--yes-playlist");
  else args.push("--no-playlist");

  const lang = (o.subtitleLang ?? "en").replace(/[^a-zA-Z-]/g, "") || "en";

  if (o.mode === "audio") {
    args.push("-f", formatSelector(o.mode), "-x");
    const fmt = o.audioFormat ?? "mp3";
    args.push("--audio-format", fmt === "best" ? "best" : fmt);
    if (fmt !== "best" && fmt !== "wav" && o.audioBitrate) {
      args.push("--audio-quality", `${o.audioBitrate}K`);
    }
  } else if (o.mode === "mute") {
    const container = containerFor(o);
    args.push("-f", formatSelector(o.mode), "-S", sortSpec(o), "--remux-video", container);
  } else {
    const container = containerFor(o);
    args.push("-f", formatSelector(o.mode), "-S", sortSpec(o), "--merge-output-format", container);
    if (o.subtitles === "embed") {
      args.push("--embed-subs", "--sub-langs", `${lang}.*,${lang},-live_chat`);
    } else if (o.subtitles === "srt") {
      args.push("--write-subs", "--convert-subs", "srt", "--sub-langs", `${lang}.*,${lang},-live_chat`);
    }
  }

  if (o.embedMetadata && o.mode !== "mute") args.push("--embed-metadata");

  args.push(...hostExtraArgs(target));
  // Register only files that reached the end of postprocessing. Intermediate
  // streams left behind by a failed merge/conversion are not valid results.
  args.push("--print", "after_move:%(filepath)j", "--no-simulate");

  const run = (extra: string[] = []) =>
    runYtdlp([...args, ...extra, "--", target], DOWNLOAD_TIMEOUT_MS, "download");

  let stdout: string;
  try {
    stdout = await run();
  } catch (first) {
    // A source may advertise a dead or protected variant alongside a usable
    // public one. Check alternatives without enabling unplayable/DRM formats.
    if (first instanceof ProcessingError && ["ACCESS_BLOCKED", "NO_FORMATS", "EMPTY_DOWNLOAD", "DRM", "TRANSFER_FAILED"].includes(first.code)) {
      try {
        const extra = ["--check-formats"];
        if (first.code === "TRANSFER_FAILED") {
          // A short format probe cannot detect a stream that cuts off midway.
          // Exclude the format IDs of partial split streams before retrying.
          const partialIds = (await readdir(dir)).flatMap(name => {
            const match = name.match(/\.f([\w-]+)\.[^.]+\.part$/);
            return match ? [match[1]] : [];
          });
          if (partialIds.length) extra.push("-f", formatSelector(o.mode, partialIds));
        }
        stdout = await run(extra);
      } catch (second) {
        await discardDir(dir);
        throw second instanceof ProcessingError && second.code === "PROCESSING" ? first : second;
      }
    } else {
      await discardDir(dir);
      throw first;
    }
  }

  const completed = new Set<string>();
  for (const line of stdout.split("\n")) {
    try {
      const filename: unknown = JSON.parse(line);
      if (typeof filename === "string" && path.dirname(filename) === dir) {
        completed.add(path.basename(filename));
      }
    } catch { /* Ignore ordinary yt-dlp progress/log lines. */ }
  }
  if (!completed.size) {
    await discardDir(dir);
    throw new ProcessingError("PROCESSING", "No finished media file was returned for this link.");
  }

  // Some platforms only expose a combined video/audio file. Format selection
  // alone cannot mute it; explicitly remove audio even on that fallback.
  if (o.mode === "mute") {
    try {
      for (const name of completed) {
        const input = path.join(dir, name);
        const output = path.join(dir, `.muted${path.extname(name)}`);
        await execFileAsync(FFMPEG_PATH, [
          "-nostdin", "-y", "-v", "error", "-i", input,
          "-map", "0:v:0", "-c:v", "copy", "-an", "-sn", "-dn", output,
        ], { timeout: DOWNLOAD_TIMEOUT_MS, killSignal: "SIGKILL" });
        await rename(output, input);
      }
    } catch (e) {
      await discardDir(dir);
      throw toProcessingError(e);
    }
  }

  const names = (await readdir(dir)).filter(n => completed.has(n) || /\.(srt|vtt)$/.test(n));
  // Media first, subtitles after.
  names.sort((a, b) => {
    const sub = (n: string) => (/\.(srt|vtt)$/.test(n) ? 1 : 0);
    return sub(a) - sub(b) || a.localeCompare(b);
  });
  if (!names.length) {
    await discardDir(dir);
    throw new ProcessingError("PROCESSING", "No usable media stream was returned for this link.");
  }

  const files: JobFile[] = [];
  for (const name of names) {
    const p = path.join(dir, name);
    const s = await stat(p);
    if (!s.isFile() || s.size === 0) continue;
    files.push(
      registerFile({ dir, path: p, filename: name, size: s.size, mime: mimeFor(name) }),
    );
  }
  if (!files.length) {
    await discardDir(dir);
    throw new ProcessingError("PROCESSING", "The prepared file was empty.");
  }
  return { title: info.title ?? files[0].filename, files };
}

/* --------------------------------- status -------------------------------- */

let versionCache: {
  at: number;
  value: { ok: boolean; engine?: string; ffmpeg?: boolean; cookies?: boolean };
} | null = null;

export async function engineStatus() {
  if (versionCache && Date.now() - versionCache.at < 60_000) return versionCache.value;
  try {
    const [{ stdout: v }, ff, cookies] = await Promise.all([
      execFileAsync(YTDLP_PATH, ["--version"], { timeout: 10_000 }),
      execFileAsync(FFMPEG_PATH, ["-version"], { timeout: 10_000 }).then(
        () => true,
        () => false,
      ),
      cookiesInstalled(),
    ]);
    versionCache = {
      at: Date.now(),
      value: { ok: true, engine: `yt-dlp ${v.trim()}`, ffmpeg: ff, cookies },
    };
  } catch {
    versionCache = { at: Date.now(), value: { ok: false } };
  }
  return versionCache.value;
}
