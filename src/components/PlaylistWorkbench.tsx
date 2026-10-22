"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { zip, type Zippable } from "fflate";
import {
  ApiError,
  apiPlaylist,
  apiPrepare,
  apiStatus,
  fetchPrepared,
  isLikelyUrl,
  type PlaylistInfo,
} from "@/lib/api";
import { queueAdd, queueUpdate } from "@/lib/queue";
import { useSettings } from "@/lib/settings";
import { IconClipboard, IconLink, IconLoader, IconX } from "./icons";

type ItemState = "idle" | "waiting" | "preparing" | "downloading" | "completed" | "failed";

/**
 * Output menu: the full matrix the processing engine supports. Encoded select
 * values — "v:settings" | "v:<quality>" for video, "a:<format>[:<bitrate>]"
 * for audio-only. Fields left unset fall back to the on-device settings.
 */
interface OutputChoice {
  mode: "auto" | "audio";
  videoQuality?: string;
  audioFormat?: string;
  audioBitrate?: string;
}

function parseOutput(value: string): OutputChoice {
  const [kind, a, b] = value.split(":");
  if (kind === "a") {
    return { mode: "audio", audioFormat: a, ...(b ? { audioBitrate: b } : {}) };
  }
  return { mode: "auto", ...(a && a !== "settings" ? { videoQuality: a } : {}) };
}

const VIDEO_OPTIONS: [string, string][] = [
  ["v:max", "Best available"],
  ["v:2160", "2160p (4K)"],
  ["v:1440", "1440p"],
  ["v:1080", "1080p"],
  ["v:720", "720p"],
  ["v:480", "480p"],
  ["v:360", "360p"],
];

const AUDIO_OPTIONS: [string, string][] = [
  ["a:mp3:320", "MP3 · 320 kbps"],
  ["a:mp3:256", "MP3 · 256 kbps"],
  ["a:mp3:192", "MP3 · 192 kbps"],
  ["a:mp3:128", "MP3 · 128 kbps"],
  ["a:ogg", "OGG"],
  ["a:opus", "Opus"],
  ["a:wav", "WAV (uncompressed)"],
];

export function PlaylistWorkbench({ placeholder }: { placeholder: string }) {
  const settings = useSettings();
  const [value, setValue] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [playlist, setPlaylist] = useState<PlaylistInfo | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState("");
  const [output, setOutput] = useState("v:settings");
  const [subtitles, setSubtitles] = useState<"none" | "embed" | "srt">("none");
  const [states, setStates] = useState<Record<string, { state: ItemState; progress?: number; error?: string }>>({});
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [instanceOk, setInstanceOk] = useState<boolean | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const cancelRef = useRef(false);

  useEffect(() => {
    let alive = true;
    apiStatus().then((s) => alive && setInstanceOk(s.ok));
    return () => {
      alive = false;
    };
  }, []);

  // Warn before leaving while a batch is processing (spec: keep the page open).
  useEffect(() => {
    if (!running) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [running]);

  const valid = isLikelyUrl(value);

  const analyze = useCallback(async (url: string) => {
    setError(null);
    setSummary(null);
    setPlaylist(null);
    setStates({});
    setAnalyzing(true);
    try {
      const info = await apiPlaylist(url.trim());
      setPlaylist(info);
      setSelected(new Set(info.entries.map((e) => e.id)));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "The playlist could not be analyzed.");
    } finally {
      setAnalyzing(false);
    }
  }, []);

  // A playlist link handed off from another page (workbench redirect or the
  // PWA share target) arrives as ?u=…; load it immediately.
  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get("u");
    if (shared && isLikelyUrl(shared)) {
      setValue(shared.trim());
      void analyze(shared);
    }
  }, [analyze]);

  const visible = useMemo(() => {
    if (!playlist) return [];
    const f = filter.trim().toLowerCase();
    return f
      ? playlist.entries.filter((e) => e.title.toLowerCase().includes(f))
      : playlist.entries;
  }, [playlist, filter]);

  const allVisibleSelected = visible.length > 0 && visible.every((e) => selected.has(e.id));

  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) visible.forEach((e) => next.delete(e.id));
      else visible.forEach((e) => next.add(e.id));
      return next;
    });
  };

  const downloadZip = useCallback(async () => {
    if (!playlist) return;
    const chosen = playlist.entries.filter((e) => selected.has(e.id));
    if (!chosen.length) return;

    setRunning(true);
    setSummary(null);
    cancelRef.current = false;
    const qid = queueAdd({
      filename: `${playlist.title}.zip`,
      status: "preparing",
      progress: 0,
    });

    const init: typeof states = {};
    chosen.forEach((e) => (init[e.id] = { state: "waiting" }));
    setStates(init);

    const collected: { name: string; data: Uint8Array }[] = [];
    const failed: string[] = [];
    let done = 0;

    const setItem = (id: string, patch: { state: ItemState; progress?: number; error?: string }) =>
      setStates((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));

    for (let i = 0; i < chosen.length; i++) {
      if (cancelRef.current) break;
      const entry = chosen[i];
      const prefix = String(i + 1).padStart(2, "0");
      try {
        setItem(entry.id, { state: "preparing" });
        const choice = parseOutput(output);
        // Only send explicit overrides; absent keys keep the settings values.
        const overrides: Record<string, string> = {};
        if (choice.videoQuality) overrides.videoQuality = choice.videoQuality;
        if (choice.audioFormat) overrides.audioFormat = choice.audioFormat;
        if (choice.audioBitrate) overrides.audioBitrate = choice.audioBitrate;
        const res = await apiPrepare(entry.url, choice.mode, settings, overrides);
        if (res.kind !== "files") throw new ApiError("PICKER", "Unexpected multi-item entry.");
        setItem(entry.id, { state: "downloading", progress: 0 });
        for (const file of res.files) {
          if (choice.mode === "auto" && subtitles === "none" && /\.(srt|vtt)$/.test(file.filename)) continue;
          const data = await fetchPrepared(file, (fr) => {
            setItem(entry.id, { state: "downloading", progress: fr });
            queueUpdate(qid, {
              status: "downloading",
              progress: (done + fr) / chosen.length,
            });
          });
          collected.push({ name: `${prefix} - ${file.filename}`, data });
        }
        setItem(entry.id, { state: "completed", progress: 1 });
      } catch (e) {
        failed.push(entry.title);
        setItem(entry.id, {
          state: "failed",
          error: e instanceof ApiError ? e.message : "failed",
        });
      }
      done++;
      queueUpdate(qid, { progress: done / chosen.length });
    }

    if (collected.length) {
      // Uncompressed ZIP (store) — media is already encoded (spec §8.4).
      const entriesMap: Zippable = {};
      for (const f of collected) entriesMap[f.name] = [f.data, { level: 0 }];
      const zipped = await new Promise<Uint8Array>((resolve, reject) =>
        zip(entriesMap, { level: 0 }, (err, out) => (err ? reject(err) : resolve(out))),
      );
      const safeTitle = playlist.title.replace(/[\\/:*?"<>|]/g, "_").slice(0, 120) || "playlist";
      const blobUrl = URL.createObjectURL(
        new Blob([zipped.slice().buffer as ArrayBuffer], { type: "application/zip" }),
      );
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${safeTitle}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
      queueUpdate(qid, { status: "completed", progress: 1 });
    } else {
      queueUpdate(qid, { status: "failed", error: "no files completed" });
    }

    setSummary(
      failed.length
        ? `${collected.length} file${collected.length === 1 ? "" : "s"} packaged. ${failed.length} item${failed.length === 1 ? "" : "s"} failed: ${failed.slice(0, 3).join(", ")}${failed.length > 3 ? "…" : ""}`
        : `${collected.length} file${collected.length === 1 ? "" : "s"} packaged into the ZIP.`,
    );
    setRunning(false);
  }, [playlist, selected, output, subtitles, settings]);

  const onPaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setValue(text.trim());
    } catch {
      // clipboard unavailable; user can paste manually
    }
  };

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
        <span className="formats-badge">{analyzing ? "analyzing playlist" : "Ready"}</span>
      </div>

      <form
        className="omnibox"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && !analyzing && !running) void analyze(value);
        }}
      >
        <span className="omnibox-icon" aria-hidden="true">
          {analyzing ? <IconLoader className="spin" /> : <IconLink />}
        </span>
        <input
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          maxLength={512}
          placeholder={placeholder}
          aria-label="Playlist link"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={analyzing || running}
        />
        {value ? (
          <button type="button" className="omnibox-clear" aria-label="clear input" onClick={() => setValue("")}>
            <IconX />
          </button>
        ) : null}
        <button type="submit" className="omnibox-download" aria-label="analyze playlist" disabled={!valid || analyzing || running}>
          {analyzing ? "…" : ">> analyze"}
        </button>
      </form>

      <div className="workbench-actions">
        <span className="workbench-note" style={{ margin: 0 }}>
          Use a YouTube URL that contains a playlist ID in the list parameter.
        </span>
        <button type="button" className="btn btn-elevated" onClick={() => void onPaste()}>
          <IconClipboard />
          paste
        </button>
      </div>

      {error ? (
        <div className="workbench-error" role="alert">
          <img src="/mascot/error.svg" alt="" width={44} height={44} />
          <div>
            <p style={{ margin: 0 }}>{error}</p>
            <button type="button" className="btn" style={{ marginTop: 10 }} onClick={() => setError(null)}>
              got it
            </button>
          </div>
        </div>
      ) : null}

      {playlist ? (
        <div className="playlist-panel">
          <h3 style={{ marginBottom: 12 }}>{playlist.title}</h3>
          <div className="playlist-controls">
            <button type="button" className="btn" onClick={toggleAll} disabled={running}>
              {allVisibleSelected ? "Unselect all" : "Select all"}
            </button>
            <input
              type="search"
              placeholder="Filter by title"
              aria-label="Filter by title"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            <label className="workbench-note" style={{ margin: 0 }}>
              <span className="visually-hidden">Output format</span>
              <select
                value={output}
                onChange={(e) => setOutput(e.target.value)}
                disabled={running}
                className="btn"
                style={{ paddingRight: 28 }}
              >
                <optgroup label="MP4 video">
                  <option value="v:settings">
                    From settings (
                    {settings.videoQuality === "max" ? "best" : `${settings.videoQuality}p`})
                  </option>
                  {VIDEO_OPTIONS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Audio only">
                  {AUDIO_OPTIONS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            {output.startsWith("v:") ? (
              <label className="workbench-note" style={{ margin: 0 }}>
                <span className="visually-hidden">Subtitles</span>
                <select
                  value={subtitles}
                  onChange={(e) => setSubtitles(e.target.value as typeof subtitles)}
                  disabled={running}
                  className="btn"
                  style={{ paddingRight: 28 }}
                >
                  <option value="none">No subtitles</option>
                  <option value="embed">Embedded subtitles</option>
                  <option value="srt">Separate SRT files</option>
                </select>
              </label>
            ) : null}
            <span className="playlist-count">
              {selected.size} of {playlist.entries.length} selected
            </span>
          </div>

          <ul className="playlist-list">
            {visible.map((entry) => {
              const st = states[entry.id];
              return (
                <li className="playlist-item" key={entry.id} data-state={st?.state ?? "idle"}>
                  <input
                    type="checkbox"
                    aria-label={`Select ${entry.title}`}
                    checked={selected.has(entry.id)}
                    disabled={running}
                    onChange={(e) => {
                      setSelected((prev) => {
                        const next = new Set(prev);
                        if (e.target.checked) next.add(entry.id);
                        else next.delete(entry.id);
                        return next;
                      });
                    }}
                  />
                  {entry.thumbnail ? (
                    <img src={entry.thumbnail} alt="" width={64} height={36} loading="lazy" />
                  ) : (
                    <span className="skeleton" style={{ width: 64, height: 36, flex: "none" }} />
                  )}
                  <span className="pl-title" title={entry.title}>
                    {entry.title}
                  </span>
                  <span className="pl-state">
                    {st && st.state !== "idle"
                      ? st.state === "downloading" && typeof st.progress === "number"
                        ? `downloading ${Math.round(st.progress * 100)}%`
                        : st.state
                      : formatDuration(entry.duration)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="workbench-actions">
            <span className="workbench-note" style={{ margin: 0 }}>
              Keep the page open while processing. Large playlists require enough device memory
              for the ZIP.
            </span>
            {running ? (
              <button type="button" className="btn btn-destructive" onClick={() => (cancelRef.current = true)}>
                stop after current item
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-brand"
                disabled={selected.size === 0}
                onClick={() => void downloadZip()}
              >
                {">> download " + selected.size + " item" + (selected.size === 1 ? "" : "s") + " as ZIP"}
              </button>
            )}
          </div>

          {summary ? (
            <p className="workbench-note" role="status">
              {summary}
            </p>
          ) : null}
        </div>
      ) : null}

      <noscript>
        <p className="workbench-note">JavaScript is required for playlist downloads on this device.</p>
      </noscript>
    </div>
  );
}

function formatDuration(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds)) return "";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
