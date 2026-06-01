import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";

type ProjectUpdate = {
  title?: string;
  timelineJson?: Record<string, unknown> | null;
  updatedAt: Date;
};

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const project = await db.query.projects.findFirst({
    where: and(eq(projects.id, id), eq(projects.userId, session.user.id)),
    with: {
      assets: true,
      jobs: true,
    }
  });

  if (!project) return new NextResponse("Not Found", { status: 404 });
  return NextResponse.json(project);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  try {
    const { title, timelineJson } = await req.json();
    const updateData: ProjectUpdate = { updatedAt: new Date() };
    if (title !== undefined) updateData.title = title;
    if (timelineJson !== undefined) updateData.timelineJson = timelineJson;

    const [updated] = await db.update(projects)
      .set(updateData)
      .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  await db.delete(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)));

  return new NextResponse("Deleted", { status: 200 });
}
