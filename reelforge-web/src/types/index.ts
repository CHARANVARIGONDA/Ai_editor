export type User = {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  plan: string;
  stripeCustomerId?: string | null;
  createdAt: Date;
};

export type Project = {
  id: string;
  userId: string;
  title: string;
  status: 'draft' | 'processing' | 'ready' | 'failed';
  thumbnailUrl?: string | null;
  timelineJson?: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
  jobs?: Job[];
  assets?: Asset[];
};

export type Asset = {
  id: string;
  projectId: string;
  type: string;
  s3Key: string;
  s3Bucket: string;
  duration?: number | null;
  metadata?: Record<string, unknown> | null;
  createdAt: Date;
};

export type Job = {
  id: string;
  projectId: string;
  type: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
  progress: number;
  resultUrl?: string | null;
  error?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Export = {
  id: string;
  projectId: string;
  cdnUrl: string;
  s3Key: string;
  format: string;
  resolution: string;
  createdAt: Date;
};

export type MusicTrack = {
  id: string;
  title: string;
  artist: string;
  moodTags: string[];
  bpm?: number | null;
  duration: number;
  s3Key: string;
  licenseType: string;
};

export type Clip = {
  id: string;
  assetId: string;
  startTime: number;
  endTime: number;
  trackIndex: number;
};

export type EditDecision = {
  clips: Clip[];
  transitions: Record<string, unknown>[];
};

export type TimelineState = {
  tracks: Clip[][];
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  selectedClipId: string | null;
  zoom: number;
};
