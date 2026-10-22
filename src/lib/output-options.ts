import type { Settings } from "./settings";

/** Video quality choices offered wherever an output menu appears. */
export const VIDEO_QUALITY_OPTIONS: [string, string][] = [
  ["max", "Best available"],
  ["2160", "2160p (4K)"],
  ["1440", "1440p"],
  ["1080", "1080p"],
  ["720", "720p"],
  ["480", "480p"],
  ["360", "360p"],
];

/** Audio format choices ("format" or "format:bitrate"). */
export const AUDIO_FORMAT_OPTIONS: [string, string][] = [
  ["mp3:320", "MP3 · 320 kbps"],
  ["mp3:256", "MP3 · 256 kbps"],
  ["mp3:192", "MP3 · 192 kbps"],
  ["mp3:128", "MP3 · 128 kbps"],
  ["ogg", "OGG"],
  ["opus", "Opus"],
  ["wav", "WAV (uncompressed)"],
];

export function settingsVideoLabel(s: Settings): string {
  return s.videoQuality === "max" ? "best" : `${s.videoQuality}p`;
}

export function settingsAudioLabel(s: Settings, mp3Override?: boolean): string {
  const fmt = mp3Override ? "mp3" : s.audioFormat;
  if (fmt === "best") return "best source format";
  const name = fmt.toUpperCase();
  return fmt === "wav" ? name : `${name} · ${s.audioBitrate} kbps`;
}

/** Per-request overrides for an "fmt[:bitrate]" audio choice. */
export function audioOverrides(choice: string): { audioFormat: string; audioBitrate?: string } {
  const [audioFormat, audioBitrate] = choice.split(":");
  return audioBitrate ? { audioFormat, audioBitrate } : { audioFormat };
}
