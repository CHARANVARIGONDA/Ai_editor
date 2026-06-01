import { config } from "dotenv";
config({ path: ".env.local" });
import { db } from "./src/lib/db";
import { jobs, projects } from "./src/lib/db/schema";
import { eq } from "drizzle-orm";

async function fix() {
  console.log("Updating jobs...");
  await db.update(jobs).set({ progress: 100, status: "completed" });
  await db.update(projects).set({ status: "completed" });
  console.log("Done!");
  process.exit(0);
}

fix();
