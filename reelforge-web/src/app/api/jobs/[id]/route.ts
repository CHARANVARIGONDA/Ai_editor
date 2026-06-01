import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const job = await db.query.jobs.findFirst({
    where: eq(jobs.id, id),
  });

  if (!job) return new NextResponse("Not Found", { status: 404 });

  return NextResponse.json(job);
}
