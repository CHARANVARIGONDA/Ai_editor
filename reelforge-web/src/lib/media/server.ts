import { promises as fs } from "fs";
import path from "path";
import { buildProxyManifest, UploadSessionManifest } from "./pipeline";

const uploadRoot = path.join(process.cwd(), ".uploads");

export function getSessionDir(sessionId: string) {
  return path.join(uploadRoot, sessionId);
}

function getManifestPath(sessionId: string) {
  return path.join(getSessionDir(sessionId), "manifest.json");
}

export async function ensureSessionDir(sessionId: string) {
  await fs.mkdir(path.join(getSessionDir(sessionId), "chunks"), { recursive: true });
}

export async function writeManifest(manifest: UploadSessionManifest) {
  await ensureSessionDir(manifest.id);
  await fs.writeFile(getManifestPath(manifest.id), JSON.stringify(manifest, null, 2));
}

export async function readManifest(sessionId: string) {
  const raw = await fs.readFile(getManifestPath(sessionId), "utf8");
  return JSON.parse(raw) as UploadSessionManifest;
}

export async function saveChunk(sessionId: string, chunkIndex: number, bytes: ArrayBuffer) {
  await ensureSessionDir(sessionId);
  await fs.writeFile(path.join(getSessionDir(sessionId), "chunks", `${chunkIndex}.part`), Buffer.from(bytes));
}

export async function mergeChunks(session: UploadSessionManifest) {
  const targetPath = path.join(getSessionDir(session.id), "original.bin");
  const handle = await fs.open(targetPath, "w");
  try {
    for (let index = 0; index < session.totalChunks; index += 1) {
      const chunkPath = path.join(getSessionDir(session.id), "chunks", `${index}.part`);
      const chunk = await fs.readFile(chunkPath);
      await handle.write(chunk);
    }
  } finally {
    await handle.close();
  }
  return targetPath;
}

export async function completeSession(sessionId: string) {
  const manifest = await readManifest(sessionId);
  const now = new Date().toISOString();
  const merging = { ...manifest, status: "merging" as const, updatedAt: now };
  await writeManifest(merging);
  await mergeChunks(merging);

  const ready = { ...merging, status: "ready" as const, updatedAt: new Date().toISOString() };
  await writeManifest(ready);
  await fs.writeFile(path.join(getSessionDir(sessionId), "proxy.json"), JSON.stringify(buildProxyManifest(ready), null, 2));
  return ready;
}
