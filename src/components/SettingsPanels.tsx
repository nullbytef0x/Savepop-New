"use client";

import { useEffect, useState } from "react";
import { apiStatus } from "@/lib/api";
import {
  resetSettings,
  updateSettings,
  useSettings,
  type Settings,
} from "@/lib/settings";

function Row({
  label,
  sub,
  children,
}: {
  label: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="settings-row">
      <div>
        <span className="s-label">{label}</span>
        {sub ? <span className="s-sub">{sub}</span> : null}
      </div>
      {children}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="toggle"
      onClick={() => onChange(!checked)}
    />
  );
}

function Seg<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="seg-group" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          className="btn"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Select<K extends keyof Settings>({
  k,
  options,
  label,
}: {
  k: K;
  options: [Settings[K] & string, string][];
  label: string;
}) {
  const s = useSettings();
  return (
    <select
      aria-label={label}
      value={s[k] as string}
      onChange={(e) => updateSettings({ [k]: e.target.value } as Partial<Settings>)}
    >
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );
}

export function SettingsPanel({ tab }: { tab: string }) {
  const s = useSettings();
  const [engine, setEngine] = useState<string | null>(null);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if (tab !== "instances") return;
    let alive = true;
    apiStatus().then((r) => alive && setEngine(r.ok ? (r.engine ?? "connected") : "unreachable"));
    return () => {
      alive = false;
    };
  }, [tab]);

  switch (tab) {
    case "appearance":
      return (
        <div className="settings-group">
          <Row
            label="theme"
            sub="auto theme switches between light and dark themes depending on your device's display mode."
          >
            <Seg
              label="theme"
              value={s.theme}
              options={[
                ["auto", "auto"],
                ["light", "light"],
                ["dark", "dark"],
              ]}
              onChange={(theme) => updateSettings({ theme })}
            />
          </Row>
        </div>
      );
    case "accessibility":
      return (
        <div className="settings-group">
          <Row label="reduce motion" sub="disables interface animations and transitions.">
            <Toggle
              label="reduce motion"
              checked={s.reduceMotion}
              onChange={(reduceMotion) => updateSettings({ reduceMotion })}
            />
          </Row>
          <Row label="reduce transparency" sub="uses solid backdrops behind dialogs.">
            <Toggle
              label="reduce transparency"
              checked={s.reduceTransparency}
              onChange={(reduceTransparency) => updateSettings({ reduceTransparency })}
            />
          </Row>
        </div>
      );
    case "video":
      return (
        <>
          <div className="settings-group">
            <Row label="video quality" sub="the source sets the upper limit; SavePop never upscales.">
              <Select
                k="videoQuality"
                label="video quality"
                options={[
                  ["max", "best available"],
                  ["2160", "2160p (4K)"],
                  ["1440", "1440p"],
                  ["1080", "1080p"],
                  ["720", "720p"],
                  ["480", "480p"],
                  ["360", "360p"],
                ]}
              />
            </Row>
            <Row label="preferred codec" sub="h264 is the most compatible choice.">
              <Select
                k="videoCodec"
                label="preferred codec"
                options={[
                  ["h264", "h264 (mp4)"],
                  ["vp9", "vp9 (webm)"],
                  ["av1", "av1"],
                ]}
              />
            </Row>
            <Row label="container" sub="auto picks a container that fits the codec.">
              <Select
                k="videoContainer"
                label="container"
                options={[
                  ["auto", "auto"],
                  ["mp4", "mp4"],
                  ["webm", "webm"],
                  ["mkv", "mkv"],
                ]}
              />
            </Row>
          </div>
          <div className="settings-group">
            <Row label="subtitles" sub="used when the source provides captions.">
              <Select
                k="subtitles"
                label="subtitles"
                options={[
                  ["none", "no subtitles"],
                  ["embed", "embed in video"],
                  ["srt", "separate srt file"],
                ]}
              />
            </Row>
            <Row label="subtitle language" sub="two-letter code, like en or es.">
              <input
                type="text"
                aria-label="subtitle language"
                maxLength={5}
                value={s.subtitleLang}
                onChange={(e) =>
                  updateSettings({ subtitleLang: e.target.value.replace(/[^a-zA-Z-]/g, "") })
                }
                style={{ maxWidth: 90 }}
              />
            </Row>
          </div>
        </>
      );
    case "audio":
      return (
        <div className="settings-group">
          <Row label="audio format" sub="used by Audio mode and the YouTube to MP3 tool.">
            <Select
              k="audioFormat"
              label="audio format"
              options={[
                ["mp3", "mp3"],
                ["best", "best (no conversion)"],
                ["ogg", "ogg"],
                ["opus", "opus"],
                ["wav", "wav"],
              ]}
            />
          </Row>
          <Row label="audio bitrate" sub="a higher bitrate cannot restore missing detail.">
            <Select
              k="audioBitrate"
              label="audio bitrate"
              options={[
                ["320", "320 kbps"],
                ["256", "256 kbps"],
                ["192", "192 kbps"],
                ["128", "128 kbps"],
                ["96", "96 kbps"],
              ]}
            />
          </Row>
          <Row label="audio track" sub="keep the original track or prefer an available dub.">
            <Select
              k="audioTrack"
              label="audio track"
              options={[
                ["original", "original"],
                ["dubbed", "dubbed when available"],
              ]}
            />
          </Row>
        </div>
      );
    case "metadata":
      return (
        <div className="settings-group">
          <Row label="embed metadata" sub="keeps title and source info in the file when available.">
            <Toggle
              label="embed metadata"
              checked={s.embedMetadata}
              onChange={(embedMetadata) => updateSettings({ embedMetadata })}
            />
          </Row>
          <Row label="filename style" sub="pretty: title · classic: title [id] · basic: id.">
            <Select
              k="filenameStyle"
              label="filename style"
              options={[
                ["pretty", "pretty"],
                ["classic", "classic"],
                ["basic", "basic"],
              ]}
            />
          </Row>
        </div>
      );
    case "local-processing":
      return (
        <div className="settings-group">
          <Row
            label="on-device processing"
            sub="when possible, merging and remuxing happen in your browser so media stays on your device."
          >
            <Select
              k="localProcessing"
              label="on-device processing"
              options={[
                ["auto", "auto"],
                ["preferred", "preferred"],
                ["off", "off"],
              ]}
            />
          </Row>
        </div>
      );
    case "instances":
      return (
        <>
          <div className="settings-group">
            <Row label="processing instance" sub="the server that fetches public media for you.">
              <Select
                k="instance"
                label="processing instance"
                options={[
                  ["community", "community instance"],
                  ["custom", "custom instance"],
                ]}
              />
            </Row>
            {s.instance === "custom" ? (
              <Row label="custom instance url" sub="a SavePop-compatible processing API base URL.">
                <input
                  type="url"
                  aria-label="custom instance url"
                  placeholder="https://instance.example/api"
                  value={s.customInstanceUrl}
                  onChange={(e) => updateSettings({ customInstanceUrl: e.target.value })}
                />
              </Row>
            ) : null}
          </div>
          <p className="workbench-note">
            instance status: <strong>{engine ?? "checking…"}</strong>
          </p>
        </>
      );
    case "privacy":
      return (
        <>
          <div className="settings-group">
            <Row
              label="clear locally stored app data"
              sub="removes settings saved in this browser. downloads are not tracked."
            >
              <button
                type="button"
                className="btn btn-destructive"
                onClick={() => {
                  resetSettings();
                  setCleared(true);
                }}
              >
                clear data
              </button>
            </Row>
          </div>
          {cleared ? (
            <p className="workbench-note" role="status">
              locally stored app data was cleared.
            </p>
          ) : null}
          <p className="workbench-note">
            settings stay on this device. SavePop does not build a download history or use your
            links for advertising.
          </p>
        </>
      );
    case "advanced":
      return (
        <>
          <div className="settings-group">
            <Row label="reset all settings" sub="returns every option to its default value.">
              <button type="button" className="btn btn-destructive" onClick={() => resetSettings()}>
                reset
              </button>
            </Row>
          </div>
          <p className="workbench-note">
            build info is available at <a href="/version.json">/version.json</a>.
          </p>
        </>
      );
    default:
      return null;
  }
}
