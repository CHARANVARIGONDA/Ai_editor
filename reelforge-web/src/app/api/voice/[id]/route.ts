import fs from "fs";
import path from "path";
import { Readable } from "stream";

const voiceRoot = path.join(process.cwd(), ".generated", "voice");

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const filePath = path.join(voiceRoot, `${id}.mp3`);
  try {
    const stat = await fs.promises.stat(filePath);
    const stream = fs.createReadStream(filePath);
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(stat.size),
        "Cache-Control": "private, max-age=86400",
      },
    });
  } catch {
    return Response.json({ error: "Voice file was not found." }, { status: 404 });
  }
}
