import { NextResponse } from "next/server";
import { analyzePlaylist, ProcessingError } from "@/server/ytdlp";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const url = typeof body.url === "string" ? body.url : "";
    const result = await analyzePlaylist(url);
    return NextResponse.json(result);
  } catch (e) {
    const pe =
      e instanceof ProcessingError
        ? e
        : new ProcessingError("INTERNAL", "The playlist could not be analyzed right now.", 500);
    return NextResponse.json(
      { error: { code: pe.code, message: pe.message } },
      { status: pe.status },
    );
  }
}
