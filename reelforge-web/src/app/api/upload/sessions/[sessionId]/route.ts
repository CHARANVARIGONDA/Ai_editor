import { readManifest, writeManifest } from "@/lib/media/server";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  try {
    return NextResponse.json(await readManifest(sessionId));
  } catch {
    return NextResponse.json({ error: "Upload session was not found." }, { status: 404 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  try {
    const manifest = await readManifest(sessionId);
    const cancelled = { ...manifest, status: "cancelled" as const, updatedAt: new Date().toISOString() };
    await writeManifest(cancelled);
    return NextResponse.json(cancelled);
  } catch {
    return NextResponse.json({ error: "Upload session was not found." }, { status: 404 });
  }
}
