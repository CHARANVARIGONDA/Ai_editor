export type JobPayload = {
  jobId: string;
  projectId: string;
  userId: string;
  rawVideoS3Key: string;
  referenceVideoS3Key?: string;
  options: {
    style: 'energetic' | 'calm' | 'cinematic' | 'minimal';
    targetDuration: number;
    includeVoiceover: boolean;
    includeCaptions: boolean;
    musicMood: string;
  };
};

export type VideoMetadata = {
  duration: number;
  width: number;
  height: number;
  fps: number;
  hasAudio: boolean;
  audioSampleRate: number | null;
  size: number;
  format: string;
};

export type TranscriptionResult = {
  fullText: string;
  segments: Array<{
    start: number;
    end: number;
    text: string;
    words: Array<{ word: string; start: number; end: number }>;
  }>;
};

export type EditDecision = {
  clips: Array<{ startTime: number; endTime: number; reason: string; energyScore: number }>;
  overallMood: string;
  paceStyle: 'fast' | 'medium' | 'slow';
  recommendedMusic: { mood: string; bpm: number; energy: string };
  hooks: string[];
  titles: string[];
  hashtags: string[];
};
