"use client";

import type { DownloadMode } from "./types";
import type { Settings } from "./settings";

/** The processing instance base; configurable per spec §11 (same-origin by default). */
const API_BASE = process.env.NEXT_PUBLIC_PROCESSING_API ?? "/api";

export interface PreparedFile {
  token: string;
  filename: string;
  size: number;
  mime: string;
}

export interface PickerEntry {
  index: number;
  title: string;
  duration?: number;
  thumbnail?: string;
}

export type PrepareResponse =
  | { kind: "files"; title: string; files: PreparedFile[] }
  | { kind: "picker"; title: string; entries: PickerEntry[] };

export interface PlaylistEntry {
  id: string;
  url: string;
  title: string;
  duration?: number;
  thumbnail?: string;
}

export interface PlaylistInfo {
  title: string;
  count: number;
  entries: PlaylistEntry[];
}

export class ApiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

async function post<T>(path: string, body: object, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new ApiError(
      "NETWORK",
      "The processing instance could not be reached. Check your connection and try again.",
    );
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      data?.error?.code ?? "UNKNOWN",
      data?.error?.message ??
        "The media could not be processed. The source may be private, restricted or removed.",
    );
  }
  return data as T;
}

export async function apiStatus(): Promise<{ ok: boolean; engine?: string }> {
  try {
    const res = await fetch(`${API_BASE}/status`, { cache: "no-store" });
    if (!res.ok) return { ok: false };
    return await res.json();
  } catch {
    return { ok: false };
  }
}

/** Download options derived from on-device settings (spec §8.1). */
export function optionsFromSettings(mode: DownloadMode, s: Settings) {
  return {
    mode,
    videoQuality: s.videoQuality,
    videoContainer: s.videoContainer,
    videoCodec: s.videoCodec,
    audioFormat: s.audioFormat,
    audioBitrate: s.audioBitrate,
    subtitles: s.subtitles,
    subtitleLang: s.subtitleLang,
    embedMetadata: s.embedMetadata,
    filenameStyle: s.filenameStyle,
  };
}

export function apiPrepare(
  url: string,
  mode: DownloadMode,
  settings: Settings,
  /** Explicit per-request overrides; spread after the settings-derived options. */
  extra?: {
    item?: number;
    mp3Override?: boolean;
    videoQuality?: string;
    audioFormat?: string;
    audioBitrate?: string;
  },
  signal?: AbortSignal,
): Promise<PrepareResponse> {
  return post<PrepareResponse>(
    "/prepare",
    { url, ...optionsFromSettings(mode, settings), ...extra },
    signal,
  );
}

export function apiPlaylist(url: string, signal?: AbortSignal): Promise<PlaylistInfo> {
  return post<PlaylistInfo>("/playlist", { url }, signal);
}

export function fileUrl(token: string): string {
  return `${API_BASE}/file/${token}`;
}

/** Hand the prepared file to the browser's native download UI. */
export function saveNative(file: PreparedFile) {
  const a = document.createElement("a");
  a.href = fileUrl(file.token);
  a.download = file.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Fetch a prepared file into memory with progress (used by the playlist ZIP flow). */
export async function fetchPrepared(
  file: PreparedFile,
  onProgress?: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<Uint8Array> {
  const res = await fetch(fileUrl(file.token), { signal });
  if (!res.ok || !res.body) {
    throw new ApiError("FETCH", "The prepared file could not be transferred.");
  }
  const total = Number(res.headers.get("Content-Length")) || file.size || 0;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    if (total > 0) onProgress?.(Math.min(received / total, 1));
  }
  const out = new Uint8Array(received);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

export function isLikelyUrl(value: string): boolean {
  const v = value.trim();
  if (v.length < 8 || v.length > 512 || /\s/.test(v)) return false;
  try {
    const u = new URL(v);
    return (u.protocol === "http:" || u.protocol === "https:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}
