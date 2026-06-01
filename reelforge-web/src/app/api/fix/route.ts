import { db } from "@/lib/db";
import { jobs, projects } from "@/lib/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  await db.update(jobs).set({ progress: 100, status: "completed" });
  await db.update(projects).set({ status: "completed" });
  return NextResponse.json({ message: "Done" });
}
