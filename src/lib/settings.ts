"use client";

import { useSyncExternalStore } from "react";

export interface Settings {
  theme: "auto" | "light" | "dark";
  reduceMotion: boolean;
  reduceTransparency: boolean;
  videoQuality: "max" | "2160" | "1440" | "1080" | "720" | "480" | "360";
  videoContainer: "auto" | "mp4" | "webm" | "mkv";
  videoCodec: "h264" | "vp9" | "av1";
  audioFormat: "mp3" | "best" | "ogg" | "opus" | "wav";
  audioBitrate: "320" | "256" | "192" | "128" | "96";
  audioTrack: "original" | "dubbed";
  subtitles: "none" | "embed" | "srt";
  subtitleLang: string;
  embedMetadata: boolean;
  filenameStyle: "pretty" | "classic" | "basic";
  localProcessing: "auto" | "preferred" | "off";
  instance: "community" | "custom";
  customInstanceUrl: string;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "auto",
  reduceMotion: false,
  reduceTransparency: false,
  videoQuality: "1080",
  videoContainer: "auto",
  videoCodec: "h264",
  audioFormat: "mp3",
  audioBitrate: "192",
  audioTrack: "original",
  subtitles: "none",
  subtitleLang: "en",
  embedMetadata: true,
  filenameStyle: "pretty",
  localProcessing: "auto",
  instance: "community",
  customInstanceUrl: "",
};

const KEY = "savepop-settings";
let cache: Settings | null = null;
const listeners = new Set<() => void>();

function read(): Settings {
  if (cache) return cache;
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    cache = DEFAULT_SETTINGS;
  }
  return cache ?? DEFAULT_SETTINGS;
}

export function getSettings(): Settings {
  return read();
}

export function updateSettings(patch: Partial<Settings>) {
  const next = { ...read(), ...patch };
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable (private mode); keep in-memory state.
  }
  applyDocumentState(next);
  listeners.forEach((l) => l());
}

export function resetSettings() {
  cache = DEFAULT_SETTINGS;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  applyDocumentState(DEFAULT_SETTINGS);
  listeners.forEach((l) => l());
}

export function applyDocumentState(s: Settings) {
  const el = document.documentElement;
  if (s.theme === "auto") delete el.dataset.theme;
  else el.dataset.theme = s.theme;
  el.dataset.reduceMotion = s.reduceMotion ? "true" : "false";
  el.dataset.reduceTransparency = s.reduceTransparency ? "true" : "false";
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_SETTINGS);
}
