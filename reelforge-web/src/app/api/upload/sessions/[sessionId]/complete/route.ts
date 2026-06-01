import { buildProxyManifest } from "@/lib/media/pipeline";
import { completeSession, readManifest } from "@/lib/media/server";
import { NextResponse } from "next/server";

export async function POST(_req: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  try {
    const manifest = await readManifest(sessionId);
    if (manifest.uploadedChunks.length !== manifest.totalChunks) {
      return NextResponse.json({ error: "Upload is incomplete. Missing chunks will be retried automatically." }, { status: 409 });
    }

    const ready = await completeSession(sessionId);
    return NextResponse.json({
      session: ready,
      proxy: buildProxyManifest(ready),
      processing: {
        queued: true,
        stages: ["metadata", "thumbnail", "proxy", "waveform", "analysis"],
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not finalize this upload. Retry finalization." }, { status: 500 });
  }
}
