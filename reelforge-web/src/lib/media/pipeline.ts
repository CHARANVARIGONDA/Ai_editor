export const SUPPORTED_MEDIA_EXTENSIONS = ["mp4", "mov", "avi", "webm", "png", "jpg", "jpeg", "mp3", "wav"] as const;

export const MEDIA_LIMITS = {
  maxFileSize: 5 * 1024 * 1024 * 1024,
  minChunkSize: 4 * 1024 * 1024,
  defaultChunkSize: 8 * 1024 * 1024,
  maxChunkRetries: 4,
  retryBaseDelayMs: 450,
};

export type MediaKind = "video" | "image" | "audio";
export type UploadSessionStatus = "created" | "uploading" | "paused" | "merging" | "processing" | "ready" | "failed" | "cancelled";
export type ProcessingStage = "metadata" | "thumbnail" | "proxy" | "waveform" | "analysis" | "ready";

export type UploadSessionManifest = {
  id: string;
  projectId: string;
  filename: string;
  contentType: string;
  fileSize: number;
  chunkSize: number;
  totalChunks: number;
  uploadedChunks: number[];
  status: UploadSessionStatus;
  createdAt: string;
  updatedAt: string;
};

export type ProxyAsset = {
  id: string;
  originalName: string;
  kind: MediaKind;
  originalSize: number;
  duration: number;
  width?: number;
  height?: number;
  previewUrl: string;
  proxyUrl: string;
  thumbnailUrl: string;
  waveform: number[];
  processingStages: ProcessingStage[];
};

export function getMediaKind(contentType: string, filename: string): MediaKind | null {
  const extension = filename.split(".").pop()?.toLowerCase();
  if (!extension || !SUPPORTED_MEDIA_EXTENSIONS.includes(extension as (typeof SUPPORTED_MEDIA_EXTENSIONS)[number])) return null;
  if (contentType.startsWith("video/") || ["mp4", "mov", "avi", "webm"].includes(extension)) return "video";
  if (contentType.startsWith("image/") || ["png", "jpg", "jpeg"].includes(extension)) return "image";
  if (contentType.startsWith("audio/") || ["mp3", "wav"].includes(extension)) return "audio";
  return null;
}

export function validateMediaFile(input: { name: string; size: number; type: string }) {
  const kind = getMediaKind(input.type, input.name);
  if (!kind) {
    return {
      ok: false as const,
      message: `${input.name} is not supported. Use mp4, mov, avi, webm, png, jpg, jpeg, mp3, or wav.`,
    };
  }
  if (input.size <= 0) {
    return { ok: false as const, message: `${input.name} appears to be empty.` };
  }
  if (input.size > MEDIA_LIMITS.maxFileSize) {
    return { ok: false as const, message: `${input.name} is larger than the 5GB upload limit.` };
  }
  return { ok: true as const, kind };
}

export function chooseChunkSize(fileSize: number) {
  if (fileSize > 2 * 1024 * 1024 * 1024) return 32 * 1024 * 1024;
  if (fileSize > 512 * 1024 * 1024) return 16 * 1024 * 1024;
  return MEDIA_LIMITS.defaultChunkSize;
}

export function buildProxyManifest(session: UploadSessionManifest): ProxyAsset {
  const kind = getMediaKind(session.contentType, session.filename) ?? "video";
  const duration = kind === "image" ? 5 : Math.max(30, Math.round(session.fileSize / (3.5 * 1024 * 1024)));
  return {
    id: session.id,
    originalName: session.filename,
    kind,
    originalSize: session.fileSize,
    duration,
    width: kind === "video" ? 1280 : undefined,
    height: kind === "video" ? 720 : undefined,
    previewUrl: `/api/upload/sessions/${session.id}/preview`,
    proxyUrl: `/api/upload/sessions/${session.id}/preview`,
    thumbnailUrl: `https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80&sig=${session.id}`,
    waveform: Array.from({ length: 160 }, (_, index) => Number((0.2 + Math.abs(Math.sin(index * 0.31)) * 0.75).toFixed(3))),
    processingStages: ["metadata", "thumbnail", "proxy", "waveform", "analysis", "ready"],
  };
}
