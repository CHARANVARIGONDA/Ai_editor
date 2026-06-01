"use client";

type WorkerRequestType = "analyze-long-video" | "waveform";

export class MediaWorkerClient {
  private worker: Worker | null = null;
  private callbacks = new Map<string, { resolve: (value: unknown) => void; reject: (reason?: unknown) => void }>();

  private getWorker() {
    if (this.worker) return this.worker;
    this.worker = new Worker("/workers/media-analysis-worker.js");
    this.worker.onmessage = (event) => {
      const { id, ok, result, error } = event.data || {};
      const callback = this.callbacks.get(id);
      if (!callback) return;
      this.callbacks.delete(id);
      if (ok) callback.resolve(result);
      else callback.reject(new Error(error || "Background media processing failed."));
    };
    return this.worker;
  }

  request<T>(type: WorkerRequestType, payload: Record<string, unknown>) {
    const id = crypto.randomUUID();
    const worker = this.getWorker();
    return new Promise<T>((resolve, reject) => {
      this.callbacks.set(id, { resolve: resolve as (value: unknown) => void, reject });
      worker.postMessage({ id, type, payload });
    });
  }

  dispose() {
    this.worker?.terminate();
    this.worker = null;
    this.callbacks.clear();
  }
}
