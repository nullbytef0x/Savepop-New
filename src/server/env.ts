import os from "node:os";
import path from "node:path";

export const YTDLP_PATH = process.env.YTDLP_PATH ?? "yt-dlp";
export const FFMPEG_PATH = process.env.FFMPEG_PATH ?? "ffmpeg";
export const YTDLP_PLUGIN_DIR = process.env.YTDLP_PLUGIN_DIR ?? path.join(process.cwd(), "yt-dlp-plugins");
/** Optional operator-configured YouTube egress; never exposed to the client. */
export const YOUTUBE_PROXY_URL = process.env.YOUTUBE_PROXY_URL;

/**
 * Operator-supplied Netscape cookies.txt, used for every yt-dlp call when the
 * file exists (yt-dlp only sends cookies to their matching domains). This is
 * the documented fix for YouTube's "Sign in to confirm you're not a bot"
 * check on server IPs. Set to an empty string to disable.
 */
export const YTDLP_COOKIES_FILE =
  process.env.YTDLP_COOKIES_FILE ?? "/secrets/cookies.txt";

/** Working dir for prepared files (tmpfs-friendly). */
export const JOBS_DIR =
  process.env.SAVEPOP_TMP ?? path.join(os.tmpdir(), "savepop-jobs");

/** Per-request limits. */
export const MAX_FILESIZE = process.env.MAX_FILESIZE ?? "4G";
export const DOWNLOAD_TIMEOUT_MS = Number(process.env.DOWNLOAD_TIMEOUT_MS ?? 600_000);
export const PROBE_TIMEOUT_MS = Number(process.env.PROBE_TIMEOUT_MS ?? 60_000);
export const JOB_TTL_MS = Number(process.env.JOB_TTL_MS ?? 15 * 60_000);
export const MAX_PLAYLIST_ENTRIES = Number(process.env.MAX_PLAYLIST_ENTRIES ?? 300);
export const MAX_CONCURRENT_JOBS = Number(process.env.MAX_CONCURRENT_JOBS ?? 4);
