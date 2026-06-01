import { readManifest, saveChunk, writeManifest } from "@/lib/media/server";
import { NextResponse } from "next/server";

export async function PUT(req: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  try {
    const chunkIndex = Number(new URL(req.url).searchParams.get("index"));
    if (!Number.isInteger(chunkIndex) || chunkIndex < 0) {
      return NextResponse.json({ error: "Invalid chunk index. Restart this upload session." }, { status: 400 });
    }

    const manifest = await readManifest(sessionId);
    if (chunkIndex >= manifest.totalChunks) {
      return NextResponse.json({ error: "Chunk is outside the upload range." }, { status: 416 });
    }

    const bytes = await req.arrayBuffer();
    await saveChunk(sessionId, chunkIndex, bytes);
    const uploadedChunks = Array.from(new Set([...manifest.uploadedChunks, chunkIndex])).sort((a, b) => a - b);
    const updated = {
      ...manifest,
      uploadedChunks,
      status: "uploading" as const,
      updatedAt: new Date().toISOString(),
    };
    await writeManifest(updated);

    return NextResponse.json({
      uploadedChunks,
      progress: Math.round((uploadedChunks.length / manifest.totalChunks) * 100),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "This chunk could not be saved. It is safe to retry." }, { status: 500 });
  }
}
