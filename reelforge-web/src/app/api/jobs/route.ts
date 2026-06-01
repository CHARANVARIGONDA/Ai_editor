import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jobs, projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
// import Redis from "ioredis"; // Assuming ioredis is installed

// const redis = new Redis(process.env.WORKER_QUEUE_REDIS_URL!);

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  try {
    const { projectId, options } = await req.json();

    // Verify project ownership
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, projectId)
    });

    if (!project || project.userId !== session.user.id) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const [job] = await db.insert(jobs).values({
      projectId,
      type: "auto_edit",
      status: "pending",
    }).returning();

    await db.update(projects).set({ status: "processing" }).where(eq(projects.id, projectId));

    // redis.lpush('video-processing', JSON.stringify({ jobId: job.id, projectId, options }));

    // Mock Background Worker to simulate processing
    (async () => {
      try {
        for (let p = 10; p <= 100; p += 15) {
          await new Promise(r => setTimeout(r, 1500));
          await db.update(jobs).set({ 
            progress: Math.min(p, 100), 
            status: p >= 100 ? "completed" : "processing" 
          }).where(eq(jobs.id, job.id));
        }
        await db.update(projects).set({ status: "completed" }).where(eq(projects.id, projectId));
      } catch (err) {
        console.error("Worker error", err);
      }
    })();

    return NextResponse.json({ jobId: job.id });
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
