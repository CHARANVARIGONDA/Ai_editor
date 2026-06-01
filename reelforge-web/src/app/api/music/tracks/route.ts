import { MUSIC_CATALOG } from "@/lib/audio/catalog";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    tracks: MUSIC_CATALOG,
    notice: "Only licensed or user-provided audio can be played/exported. Instagram/movie songs require an approved music provider integration.",
  });
}
