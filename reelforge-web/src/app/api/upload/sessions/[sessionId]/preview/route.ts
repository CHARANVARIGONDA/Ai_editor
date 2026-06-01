import { getSessionDir, readManifest } from "@/lib/media/server";
import fs from "fs";
import path from "path";
import { Readable } from "stream";

export async function GET(req: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  try {
    const manifest = await readManifest(sessionId);
    const filePath = path.join(getSessionDir(sessionId), "original.bin");
    const stat = await fs.promises.stat(filePath);
    const range = req.headers.get("range");

    if (range) {
      const [startRaw, endRaw] = range.replace(/bytes=/, "").split("-");
      const start = Number(startRaw);
      const end = endRaw ? Number(endRaw) : stat.size - 1;
      const chunkSize = end - start + 1;
      const stream = fs.createReadStream(filePath, { start, end });
      return new Response(Readable.toWeb(stream) as ReadableStream, {
        status: 206,
        headers: {
          "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": String(chunkSize),
          "Content-Type": manifest.contentType,
          "Cache-Control": "private, max-age=3600",
        },
      });
    }

    const stream = fs.createReadStream(filePath);
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      headers: {
        "Content-Length": String(stat.size),
        "Content-Type": manifest.contentType,
        "Accept-Ranges": "bytes",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return Response.json({ error: "Preview media is still processing. Retry playback in a moment." }, { status: 404 });
  }
}
