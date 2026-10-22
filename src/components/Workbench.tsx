"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ApiError,
  apiPrepare,
  apiStatus,
  isLikelyUrl,
  saveNative,
  type PickerEntry,
} from "@/lib/api";
import {
  AUDIO_FORMAT_OPTIONS,
  audioOverrides,
  settingsAudioLabel,
  settingsVideoLabel,
  VIDEO_QUALITY_OPTIONS,
} from "@/lib/output-options";
import { queueAdd, queueUpdate } from "@/lib/queue";
import { useSettings } from "@/lib/settings";
import type { DownloadMode } from "@/lib/types";
import { IconClipboard, IconLink, IconLoader, IconX } from "./icons";

/**
 * YouTube playlist detection (spec §7.6 guide: a URL whose `list` parameter
 * carries a playlist ID belongs to the playlist downloader; a watch URL
 * without one stays in the normal downloader).
 * Returns null for non-playlist links; `watch` is true when the link also
 * points at a single video, so the user gets the choice.
 */
export function youtubePlaylist(raw: string): { watch: boolean } | null {
  try {
    const u = new URL(raw.trim());
    const host = u.hostname.toLowerCase().replace(/^(www|m)\./, "");
    if (host !== "youtube.com" && host !== "music.youtube.com" && host !== "youtu.be") {
      return null;
    }
    const list = u.searchParams.get("list");
    const isPlaylistPage = u.pathname === "/playlist";
    if (!list && !isPlaylistPage) return null;
    const watch =
      (u.pathname === "/watch" && u.searchParams.has("v")) ||
      u.pathname.startsWith("/shorts/") ||
      (host === "youtu.be" && u.pathname.length > 1);
    return { watch };
  } catch {
    return null;
  }
}

const PLAYLIST_TOOL = "/tools/youtube-playlist-downloader";

export interface WorkbenchProps {
  placeholder: string;
  presetMode: DownloadMode;
  videoOnly?: boolean;
  /** Preselect MP3 regardless of the audio-format setting (YouTube to MP3 page). */
  mp3Override?: boolean;
  /** Read the shared / ?u= URL on mount (homepage, PWA share target). */
  readShareTarget?: boolean;
}

type Phase = "idle" | "preparing";

export function Workbench({
  placeholder,
  presetMode,
  videoOnly,
  mp3Override,
  readShareTarget,
}: WorkbenchProps) {
  const settings = useSettings();
  const router = useRouter();
  const [value, setValue] = useState("");
  const [mode, setMode] = useState<DownloadMode>(presetMode);
  const [phase, setPhase] = useState<Phase>("idle");
  const [instanceOk, setInstanceOk] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picker, setPicker] = useState<{ url: string; entries: PickerEntry[] } | null>(null);
  const [playlistPrompt, setPlaylistPrompt] = useState<string | null>(null);
  // "settings" follows the on-device settings; anything else is an explicit
  // per-download override (video quality, or audio "format[:bitrate]").
  const [videoChoice, setVideoChoice] = useState("settings");
  const [audioChoice, setAudioChoice] = useState("settings");
  const [isCoarse, setIsCoarse] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let alive = true;
    apiStatus().then((s) => alive && setInstanceOk(s.ok));
    setIsCoarse(window.matchMedia("(pointer: coarse)").matches);
    if (readShareTarget) {
      const shared = new URLSearchParams(window.location.search).get("u");
      if (shared) setValue(shared);
    }
    return () => {
      alive = false;
    };
  }, [readShareTarget]);

  const valid = isLikelyUrl(value);

  const run = useCallback(
    async (url: string, item?: number) => {
      setError(null);
      setPicker(null);
      setPhase("preparing");
      const qid = queueAdd({ filename: url, status: "preparing" });
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const overrides: { mp3Override?: boolean; videoQuality?: string; audioFormat?: string; audioBitrate?: string } = {};
        if (mode === "audio") {
          if (audioChoice === "settings") {
            if (mp3Override) overrides.mp3Override = true;
          } else {
            Object.assign(overrides, audioOverrides(audioChoice));
          }
        } else if (videoChoice !== "settings") {
          overrides.videoQuality = videoChoice;
        }
        const res = await apiPrepare(url, mode, settings, { item, ...overrides }, controller.signal);
        if (res.kind === "picker") {
          queueUpdate(qid, { status: "waiting", filename: res.title });
          setPicker({ url, entries: res.entries });
          setPhase("idle");
          return;
        }
        queueUpdate(qid, {
          filename: res.files[0]?.filename ?? res.title,
          status: "downloading",
        });
        for (const file of res.files) saveNative(file);
        queueUpdate(qid, { status: "completed", progress: 1 });
        setPhase("idle");
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") {
          queueUpdate(qid, { status: "failed", error: "cancelled" });
          setPhase("idle");
          return;
        }
        const message =
          e instanceof ApiError
            ? e.message
            : "The media could not be processed. Try again later.";
        queueUpdate(qid, {
          status: "failed",
          error: message,
          retry: () => void run(url, item),
        });
        setError(message);
        setPhase("idle");
      }
    },
    [mode, settings, mp3Override, videoChoice, audioChoice],
  );

  const openPlaylistTool = useCallback(
    (url: string) => {
      router.push(`${PLAYLIST_TOOL}?u=${encodeURIComponent(url)}`);
    },
    [router],
  );

  /** Entry point for a submitted link: playlist links branch to the playlist tool. */
  const submit = useCallback(
    (url: string) => {
      const pl = youtubePlaylist(url);
      if (pl) {
        if (!pl.watch) {
          // A pure playlist link has no single video to fall back to.
          openPlaylistTool(url);
          return;
        }
        setPlaylistPrompt(url);
        return;
      }
      void run(url);
    },
    [openPlaylistTool, run],
  );

  const onPaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) return;
      setValue(text.trim());
      if (isCoarse && isLikelyUrl(text)) submit(text.trim());
      else inputRef.current?.focus();
    } catch {
      inputRef.current?.focus();
    }
  }, [isCoarse, submit]);

  const busy = phase === "preparing";

  return (
    <div>
      <div className="workbench-meta">
        <span className="status-pill" data-state={instanceOk === false ? "error" : "ok"}>
          <span className="status-dot" aria-hidden="true" />
          <span aria-live="polite">
            {instanceOk === false
              ? "processing instance unreachable"
              : "connected to community processing"}
          </span>
        </span>
        <span className="formats-badge" aria-live="polite">
          {busy ? "preparing your file" : "Ready"}
        </span>
      </div>

      <form
        className="omnibox"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && !busy) submit(value.trim());
        }}
      >
        <span className="omnibox-icon" aria-hidden="true">
          {busy ? <IconLoader className="spin" /> : <IconLink />}
        </span>
        <input
          ref={inputRef}
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          maxLength={512}
          placeholder={placeholder}
          aria-label="Media link"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={busy}
        />
        {value ? (
          <button
            type="button"
            className="omnibox-clear"
            aria-label="clear input"
            onClick={() => {
              setValue("");
              inputRef.current?.focus();
            }}
          >
            <IconX />
          </button>
        ) : null}
        <button
          type="submit"
          className="omnibox-download"
          aria-label="download"
          disabled={!valid || busy}
        >
          {busy ? "…" : ">> download"}
        </button>
      </form>

      <div className="workbench-actions">
        <div className="mode-switch" role="group" aria-label="Download mode">
          <button
            type="button"
            className="btn"
            aria-pressed={mode === "auto"}
            onClick={() => setMode("auto")}
          >
            Auto
          </button>
          {!videoOnly ? (
            <button
              type="button"
              className="btn"
              aria-pressed={mode === "audio"}
              onClick={() => setMode("audio")}
            >
              Audio
            </button>
          ) : null}
          <button
            type="button"
            className="btn"
            aria-pressed={mode === "mute"}
            onClick={() => setMode("mute")}
          >
            Mute
          </button>
        </div>
        {mode === "audio" ? (
          <label className="workbench-note" style={{ margin: 0 }}>
            <span className="visually-hidden">Audio format</span>
            <select
              className="btn"
              style={{ paddingRight: 28 }}
              value={audioChoice}
              disabled={busy}
              onChange={(e) => setAudioChoice(e.target.value)}
            >
              <option value="settings">
                From settings ({settingsAudioLabel(settings, mp3Override)})
              </option>
              {AUDIO_FORMAT_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="workbench-note" style={{ margin: 0 }}>
            <span className="visually-hidden">Video quality</span>
            <select
              className="btn"
              style={{ paddingRight: 28 }}
              value={videoChoice}
              disabled={busy}
              onChange={(e) => setVideoChoice(e.target.value)}
            >
              <option value="settings">From settings ({settingsVideoLabel(settings)})</option>
              {VIDEO_QUALITY_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="button" className="btn btn-elevated" onClick={() => void onPaste()}>
          <IconClipboard />
          {/* Label chosen by CSS at first paint to avoid any hydration shift. */}
          <span className="paste-label-fine">paste</span>
          <span className="paste-label-coarse">paste and download</span>
        </button>
      </div>

      {error ? (
        <div className="workbench-error" role="alert">
          <img src="/mascot/error.svg" alt="" width={44} height={44} />
          <div>
            <p style={{ margin: 0 }}>{error}</p>
            <button
              type="button"
              className="btn"
              style={{ marginTop: 10 }}
              onClick={() => setError(null)}
            >
              got it
            </button>
          </div>
        </div>
      ) : null}

      {playlistPrompt ? (
        <div
          className="dialog-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPlaylistPrompt(null);
          }}
        >
          <div className="dialog" role="dialog" aria-modal="true" aria-label="Playlist link detected">
            <img className="dialog-mascot" src="/mascot/question.svg" alt="" width={64} height={64} />
            <h2>this link includes a playlist</h2>
            <p>
              choose videos from the whole playlist, or download only the video this link points
              at.
            </p>
            <div style={{ display: "grid", gap: 8 }}>
              <button
                type="button"
                className="btn btn-active"
                autoFocus
                onClick={() => {
                  const url = playlistPrompt;
                  setPlaylistPrompt(null);
                  openPlaylistTool(url);
                }}
              >
                open the playlist downloader
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const url = playlistPrompt;
                  setPlaylistPrompt(null);
                  void run(url);
                }}
              >
                download only this video
              </button>
              <button type="button" className="btn btn-elevated" onClick={() => setPlaylistPrompt(null)}>
                cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {picker ? (
        <div
          className="dialog-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPicker(null);
          }}
        >
          <div className="dialog" role="dialog" aria-modal="true" aria-label="Choose an item">
            <img className="dialog-mascot" src="/mascot/question.svg" alt="" width={64} height={64} />
            <h2>several items found</h2>
            <p>this link contains more than one media item. pick the one to download.</p>
            <div style={{ display: "grid", gap: 8, maxHeight: 280, overflow: "auto" }}>
              {picker.entries.map((entry) => (
                <button
                  key={entry.index}
                  type="button"
                  className="btn"
                  style={{ justifyContent: "flex-start" }}
                  onClick={() => void run(picker.url, entry.index)}
                >
                  {entry.thumbnail ? (
                    <img
                      src={entry.thumbnail}
                      alt=""
                      width={48}
                      height={27}
                      style={{ borderRadius: 4, objectFit: "cover" }}
                    />
                  ) : null}
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    {entry.index}. {entry.title}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-elevated"
              style={{ marginTop: 12 }}
              onClick={() => setPicker(null)}
            >
              cancel
            </button>
          </div>
        </div>
      ) : null}

      <noscript>
        <p className="workbench-note">JavaScript is required for downloads on this device.</p>
      </noscript>
    </div>
  );
}
