"use client";

import { useCallback, useRef, useState } from "react";

const SUPPORTED = ["mp4", "webm", "mp3", "ogg", "opus", "wav", "m4a"] as const;
type Ext = (typeof SUPPORTED)[number];

/** Lossless container rewrite targets per input (stream copy, no re-encode). */
const TARGET: Record<Ext, { ext: string; args: string[] }> = {
  mp4: { ext: "mp4", args: ["-movflags", "+faststart"] },
  m4a: { ext: "m4a", args: ["-movflags", "+faststart"] },
  webm: { ext: "webm", args: [] },
  mp3: { ext: "mp3", args: [] },
  ogg: { ext: "ogg", args: [] },
  opus: { ext: "ogg", args: [] },
  wav: { ext: "wav", args: [] },
};

type FfmpegInstance = import("@ffmpeg/ffmpeg").FFmpeg;

interface FileState {
  name: string;
  status: "loading engine" | "remuxing" | "done" | "failed";
  progress?: number;
  error?: string;
}

export function RemuxTool() {
  const [drag, setDrag] = useState(false);
  const [files, setFiles] = useState<FileState[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const ffmpegRef = useRef<FfmpegInstance | null>(null);

  const loadEngine = useCallback(async (): Promise<FfmpegInstance> => {
    if (ffmpegRef.current) return ffmpegRef.current;
    const { FFmpeg } = await import("@ffmpeg/ffmpeg");
    const ffmpeg = new FFmpeg();
    await ffmpeg.load({
      coreURL: "/vendor/ffmpeg/ffmpeg-core.js",
      wasmURL: "/vendor/ffmpeg/ffmpeg-core.wasm",
    });
    ffmpegRef.current = ffmpeg;
    return ffmpeg;
  }, []);

  const processFile = useCallback(
    async (file: File) => {
      const ext = file.name.split(".").pop()?.toLowerCase() as Ext | undefined;
      if (!ext || !SUPPORTED.includes(ext)) {
        setFiles((prev) => [
          ...prev,
          {
            name: file.name,
            status: "failed",
            error: `unsupported format. supported: ${SUPPORTED.join(", ")}`,
          },
        ]);
        return;
      }
      const idx = files.length;
      const update = (patch: Partial<FileState>) =>
        setFiles((prev) => prev.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
      setFiles((prev) => [...prev, { name: file.name, status: "loading engine" }]);

      try {
        const ffmpeg = await loadEngine();
        update({ status: "remuxing", progress: 0 });
        const onProgress = ({ progress }: { progress: number }) =>
          update({ progress: Math.min(Math.max(progress, 0), 1) });
        ffmpeg.on("progress", onProgress);

        const target = TARGET[ext];
        const inName = `in.${ext}`;
        const outName = `out.${target.ext}`;
        const buf = new Uint8Array(await file.arrayBuffer());
        await ffmpeg.writeFile(inName, buf);
        await ffmpeg.exec(["-i", inName, "-c", "copy", ...target.args, outName]);
        const data = (await ffmpeg.readFile(outName)) as Uint8Array;
        await ffmpeg.deleteFile(inName).catch(() => {});
        await ffmpeg.deleteFile(outName).catch(() => {});
        ffmpeg.off("progress", onProgress);

        const base = file.name.replace(/\.[^.]+$/, "");
        const blobUrl = URL.createObjectURL(
          new Blob([data.slice().buffer as ArrayBuffer], {
            type: target.ext === "wav" ? "audio/wav" : undefined,
          }),
        );
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = `${base} (remux).${target.ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
        update({ status: "done", progress: 1 });
      } catch {
        update({
          status: "failed",
          error: "the file could not be remuxed. it may be damaged or use an unsupported codec.",
        });
      }
    },
    [files.length, loadEngine],
  );

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    for (const file of Array.from(list)) void processFile(file);
  };

  return (
    <div>
      <div
        className="dropzone"
        data-drag={drag}
        role="button"
        tabIndex={0}
        aria-label="drag or select files"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <img src="/mascot/question.svg" alt="" width={72} height={72} />
        <span className="dz-label">drag or select files</span>
        <span className="dz-formats">supported formats: mp4, webm, mp3, ogg, opus, wav, m4a.</span>
        <input
          ref={inputRef}
          type="file"
          accept=".mp4,.webm,.mp3,.ogg,.opus,.wav,.m4a"
          multiple
          hidden
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {files.length > 0 ? (
        <ul className="queue-list" style={{ marginTop: 20 }}>
          {files.map((f, i) => (
            <li className="queue-item" key={`${f.name}-${i}`}>
              <span className="q-name">{f.name}</span>
              <span className="q-status">
                <span>{f.status === "failed" ? f.error : f.status}</span>
              </span>
              {f.status === "remuxing" ? (
                <div className="progress-bar" data-indeterminate={typeof f.progress !== "number"}>
                  <span style={{ width: `${(f.progress ?? 0.4) * 100}%` }} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      <noscript>
        <p className="workbench-note">JavaScript is required for on-device remuxing.</p>
      </noscript>
    </div>
  );
}
