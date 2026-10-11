import { NextResponse } from "next/server";
import { MAX_CONCURRENT_JOBS } from "@/server/env";
import { prepare, ProcessingError, type DownloadOptions } from "@/server/ytdlp";

export const dynamic = "force-dynamic";
export const maxDuration = 600;

const gate = ((globalThis as Record<string, unknown>).__savepopGate ??= {
  active: 0,
}) as { active: number };

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return error(new ProcessingError("BAD_REQUEST", "Invalid request.", 400));
  }

  const url = typeof body.url === "string" ? body.url : "";
  const mode = body.mode === "audio" || body.mode === "mute" ? body.mode : "auto";
  const opts: DownloadOptions = {
    mode,
    videoQuality: str(body.videoQuality),
    videoContainer: str(body.videoContainer),
    videoCodec: str(body.videoCodec),
    audioFormat: body.mp3Override ? "mp3" : str(body.audioFormat),
    audioBitrate: str(body.audioBitrate),
    subtitles: str(body.subtitles),
    subtitleLang: str(body.subtitleLang),
    embedMetadata: body.embedMetadata !== false,
    filenameStyle: str(body.filenameStyle),
    item: Number.isInteger(body.item) && (body.item as number) > 0 ? (body.item as number) : undefined,
  };

  if (gate.active >= MAX_CONCURRENT_JOBS) {
    return error(
      new ProcessingError(
        "BUSY",
        "The community processing instance is busy. Try again in a moment.",
        429,
      ),
    );
  }

  gate.active++;
  try {
    const result = await prepare(url, opts);
    if ("entries" in result) {
      return NextResponse.json({ kind: "picker", title: result.title, entries: result.entries });
    }
    return NextResponse.json({
      kind: "files",
      title: result.title,
      files: result.files.map((f) => ({
        token: f.token,
        filename: f.filename,
        size: f.size,
        mime: f.mime,
      })),
    });
  } catch (e) {
    return error(e);
  } finally {
    gate.active--;
  }
}

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.length <= 64 ? v : undefined;
}

function error(e: unknown) {
  const pe =
    e instanceof ProcessingError
      ? e
      : new ProcessingError("INTERNAL", "The media could not be processed right now.", 500);
  return NextResponse.json(
    { error: { code: pe.code, message: pe.message } },
    { status: pe.status },
  );
}
