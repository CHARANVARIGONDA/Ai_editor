"use client";

import { MEDIA_LIMITS, ProxyAsset, UploadSessionManifest, validateMediaFile } from "./pipeline";

export type UploadQueueEvent = {
  fileName: string;
  progress: number;
  stage: "validating" | "session" | "uploading" | "merging" | "processing" | "ready" | "failed" | "cancelled";
  message: string;
};

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof data.error === "string" ? data.error : "Media request failed. Please retry.");
  }
  return data as T;
}

export class MediaUploadQueue {
  private abortController = new AbortController();
  private onEvent: (event: UploadQueueEvent) => void;

  constructor(onEvent: (event: UploadQueueEvent) => void) {
    this.onEvent = onEvent;
  }

  cancel() {
    this.abortController.abort();
  }

  async uploadFiles(projectId: string, files: File[]) {
    const proxies: ProxyAsset[] = [];
    for (const file of files) {
      if (this.abortController.signal.aborted) throw new Error("Upload cancelled.");
      proxies.push(await this.uploadFile(projectId, file));
    }
    return proxies;
  }

  private async uploadFile(projectId: string, file: File) {
    this.onEvent({ fileName: file.name, progress: 0, stage: "validating", message: "Validating media file" });
    const validation = validateMediaFile(file);
    if (!validation.ok) throw new Error(validation.message);

    this.onEvent({ fileName: file.name, progress: 1, stage: "session", message: "Creating resumable upload session" });
    const session = await requestJson<UploadSessionManifest>("/api/upload/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, filename: file.name, contentType: file.type || "application/octet-stream", fileSize: file.size }),
      signal: this.abortController.signal,
    });

    const uploaded = new Set(session.uploadedChunks);
    for (let index = 0; index < session.totalChunks; index += 1) {
      if (uploaded.has(index)) continue;
      await this.uploadChunkWithRetry(session, file, index);
      uploaded.add(index);
      this.onEvent({
        fileName: file.name,
        progress: Math.round((uploaded.size / session.totalChunks) * 88),
        stage: "uploading",
        message: `Uploaded chunk ${uploaded.size} of ${session.totalChunks}`,
      });
    }

    this.onEvent({ fileName: file.name, progress: 90, stage: "merging", message: "Merging chunks server-side" });
    const complete = await requestJson<{ proxy: ProxyAsset }>(`/api/upload/sessions/${session.id}/complete`, {
      method: "POST",
      signal: this.abortController.signal,
    });
    this.onEvent({ fileName: file.name, progress: 96, stage: "processing", message: "Generating proxy, thumbnail, waveform, and metadata" });
    await sleep(250);
    this.onEvent({ fileName: file.name, progress: 100, stage: "ready", message: "Optimized preview is ready" });
    return complete.proxy;
  }

  private async uploadChunkWithRetry(session: UploadSessionManifest, file: File, index: number) {
    const start = index * session.chunkSize;
    const end = Math.min(file.size, start + session.chunkSize);
    const chunk = file.slice(start, end);

    for (let attempt = 0; attempt <= MEDIA_LIMITS.maxChunkRetries; attempt += 1) {
      try {
        if (this.abortController.signal.aborted) throw new Error("Upload cancelled.");
        await fetch(`/api/upload/sessions/${session.id}/chunks?index=${index}`, {
          method: "PUT",
          body: chunk,
          signal: this.abortController.signal,
        }).then(async (response) => {
          if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(typeof data.error === "string" ? data.error : "Chunk upload failed.");
          }
        });
        return;
      } catch (error) {
        if (this.abortController.signal.aborted) throw new Error("Upload cancelled.");
        if (attempt === MEDIA_LIMITS.maxChunkRetries) throw error;
        await sleep(MEDIA_LIMITS.retryBaseDelayMs * (attempt + 1));
      }
    }
  }
}
