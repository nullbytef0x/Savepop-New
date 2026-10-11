"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ApiError,
  apiPrepare,
  apiStatus,
  isLikelyUrl,
  saveNative,
  type PickerEntry,
} from "@/lib/api";
import { queueAdd, queueUpdate } from "@/lib/queue";
import { useSettings } from "@/lib/settings";
import type { DownloadMode } from "@/lib/types";
import { IconClipboard, IconLink, IconLoader, IconX } from "./icons";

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
  const [value, setValue] = useState("");
  const [mode, setMode] = useState<DownloadMode>(presetMode);
  const [phase, setPhase] = useState<Phase>("idle");
  const [instanceOk, setInstanceOk] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picker, setPicker] = useState<{ url: string; entries: PickerEntry[] } | null>(null);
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
        const res = await apiPrepare(url, mode, settings, { item, mp3Override }, controller.signal);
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
    [mode, settings, mp3Override],
  );

  const onPaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) return;
      setValue(text.trim());
      if (isCoarse && isLikelyUrl(text)) void run(text.trim());
      else inputRef.current?.focus();
    } catch {
      inputRef.current?.focus();
    }
  }, [isCoarse, run]);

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
          if (valid && !busy) void run(value.trim());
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
