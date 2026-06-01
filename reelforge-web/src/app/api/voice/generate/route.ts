import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";

const voiceRoot = path.join(process.cwd(), ".generated", "voice");

function splitCaptionText(text: string) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 24);
}

export async function POST(req: Request) {
  try {
    const { text, voice = "alloy", projectId = "local" } = await req.json();
    if (typeof text !== "string" || text.trim().length < 2) {
      return NextResponse.json({ error: "Voice generation failed. Add a script first." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        error: "Voice generation failed. Configure OPENAI_API_KEY or connect a TTS provider.",
      }, { status: 503 });
    }

    const response = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts",
        voice,
        input: text.trim(),
        format: "mp3",
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("TTS provider failed", detail);
      return NextResponse.json({ error: "Voice generation failed." }, { status: 502 });
    }

    const bytes = Buffer.from(await response.arrayBuffer());
    const id = crypto.randomUUID();
    await fs.mkdir(voiceRoot, { recursive: true });
    await fs.writeFile(path.join(voiceRoot, `${id}.mp3`), bytes);

    const captions = splitCaptionText(text).map((caption, index, all) => ({
      id: `${id}-caption-${index}`,
      text: caption,
      start: index * Math.max(1.8, text.length / Math.max(1, all.length) / 14),
      duration: Math.max(1.8, caption.length / 14),
    }));

    return NextResponse.json({
      id,
      projectId,
      audioUrl: `/api/voice/${id}`,
      duration: Math.max(2, captions.reduce((end, caption) => Math.max(end, caption.start + caption.duration), 0)),
      captions,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Voice generation failed." }, { status: 500 });
  }
}
