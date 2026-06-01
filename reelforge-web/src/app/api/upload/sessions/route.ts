import { chooseChunkSize, UploadSessionManifest, validateMediaFile } from "@/lib/media/pipeline";
import { writeManifest } from "@/lib/media/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { projectId, filename, contentType, fileSize } = await req.json();
    if (!projectId || !filename || !contentType || typeof fileSize !== "number") {
      return NextResponse.json({ error: "Missing upload details. Choose a valid media file and retry." }, { status: 400 });
    }

    const validation = validateMediaFile({ name: filename, size: fileSize, type: contentType });
    if (!validation.ok) {
      return NextResponse.json({ error: validation.message }, { status: fileSize > 5 * 1024 * 1024 * 1024 ? 413 : 415 });
    }

    const chunkSize = chooseChunkSize(fileSize);
    const now = new Date().toISOString();
    const manifest: UploadSessionManifest = {
      id: crypto.randomUUID(),
      projectId,
      filename,
      contentType,
      fileSize,
      chunkSize,
      totalChunks: Math.max(1, Math.ceil(fileSize / chunkSize)),
      uploadedChunks: [],
      status: "created",
      createdAt: now,
      updatedAt: now,
    };

    await writeManifest(manifest);
    return NextResponse.json(manifest);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not create an upload session. Retry in a moment." }, { status: 500 });
  }
}
