import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";

const renderRoot = path.join(process.cwd(), ".renders");

type ExportJob = {
  id: string;
  projectId: string;
  status: "queued" | "rendering" | "completed" | "failed";
  progress: number;
  quality: "1080p" | "4k";
  fps: 30 | 60;
  usesOriginalMedia: boolean;
  timeline: unknown;
  createdAt: string;
};

type TimelinePayload = {
  video?: unknown[];
};

async function writeJob(job: ExportJob) {
  await fs.mkdir(renderRoot, { recursive: true });
  await fs.writeFile(path.join(renderRoot, `${job.id}.json`), JSON.stringify(job, null, 2));
}

export async function POST(req: Request) {
  try {
    const { projectId, quality = "1080p", fps = 30, timeline } = await req.json() as { projectId?: string; quality?: string; fps?: number; timeline?: TimelinePayload };
    if (!projectId) {
      return NextResponse.json({ error: "Choose a project before exporting." }, { status: 400 });
    }
    const hasRenderableMedia = Array.isArray(timeline?.video) && timeline.video.length > 0;
    if (!hasRenderableMedia) {
      return NextResponse.json({ error: "Export failed. Add at least one video or image clip to the timeline." }, { status: 422 });
    }
    if (!process.env.RENDER_WORKER_URL && !process.env.FFMPEG_PATH) {
      return NextResponse.json({ error: "Export failed. No render worker or FFmpeg path is configured." }, { status: 503 });
    }

    const job: ExportJob = {
      id: crypto.randomUUID(),
      projectId,
      status: "queued",
      progress: 0,
      quality: quality === "4k" ? "4k" : "1080p",
      fps: fps === 60 ? 60 : 30,
      usesOriginalMedia: true,
      timeline,
      createdAt: new Date().toISOString(),
    };
    await writeJob(job);

    return NextResponse.json({
      job,
      message: "Export queued. Rendering will use original media while the editor remains on proxies.",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Export could not be queued. Retry the render." }, { status: 500 });
  }
}
