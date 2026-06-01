import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const stream = new ReadableStream({
    async start(controller) {
      const interval = setInterval(async () => {
        try {
          const job = await db.query.jobs.findFirst({
            where: eq(jobs.id, id),
          });

          if (!job) {
            clearInterval(interval);
            controller.close();
            return;
          }

          const data = JSON.stringify({
            status: job.status,
            progress: job.progress || 0,
            step: job.status === 'pending' ? 'Waiting in queue...' : 
                  (job.progress || 0) < 30 ? 'Analyzing scenes...' :
                  (job.progress || 0) < 60 ? 'Generating captions...' :
                  (job.progress || 0) < 90 ? 'Syncing music...' : 'Final render...',
            resultUrl: job.resultUrl,
            error: job.error
          });

          controller.enqueue(`data: ${data}\n\n`);

          if (job.status === 'completed' || job.status === 'failed') {
            clearInterval(interval);
            controller.close();
          }
        } catch (error) {
          clearInterval(interval);
          controller.error(error);
        }
      }, 2000);

      req.signal.addEventListener('abort', () => {
        clearInterval(interval);
      });
    }
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
