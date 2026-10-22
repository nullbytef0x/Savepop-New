import { NextResponse } from "next/server";
import { engineStatus } from "@/server/ytdlp";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = await engineStatus();
  return NextResponse.json(
    {
      ok: status.ok,
      service: "savepop-processing",
      engine: status.engine,
      ffmpeg: status.ffmpeg,
      cookies: status.cookies,
    },
    { status: status.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
