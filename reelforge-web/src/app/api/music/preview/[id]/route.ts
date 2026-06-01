import { getMusicTrack } from "@/lib/audio/catalog";

function wavBuffer(frequency: number, seconds = 8) {
  const sampleRate = 44100;
  const samples = sampleRate * seconds;
  const dataSize = samples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let index = 0; index < samples; index += 1) {
    const beat = Math.sin((2 * Math.PI * 2 * index) / sampleRate) > 0 ? 0.9 : 0.55;
    const value = Math.sin((2 * Math.PI * frequency * index) / sampleRate) * beat * 0.22;
    buffer.writeInt16LE(Math.max(-1, Math.min(1, value)) * 32767, 44 + index * 2);
  }
  return buffer;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const track = getMusicTrack(id);
  if (!track) return Response.json({ error: "Music preview was not found." }, { status: 404 });
  const frequency = 160 + (track.bpm % 80) * 4;
  const audio = wavBuffer(frequency);
  return new Response(audio, {
    headers: {
      "Content-Type": "audio/wav",
      "Content-Length": String(audio.length),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
