import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { VideoMetadata } from '../../types';

const execFileAsync = promisify(execFile);

type FfprobeStream = {
  codec_type?: string;
  width?: number;
  height?: number;
  avg_frame_rate?: string;
  r_frame_rate?: string;
  sample_rate?: string;
};

type FfprobeOutput = {
  streams?: FfprobeStream[];
  format?: {
    duration?: string;
    size?: string;
    format_name?: string;
  };
};

function parseFps(rate?: string): number {
  if (!rate || rate === '0/0') return 0;
  const [num, den] = rate.split('/').map(Number);
  if (!Number.isFinite(num)) return 0;
  if (!den) return num;
  return num / den;
}

export async function probeVideo(localPath: string): Promise<VideoMetadata> {
  try {
    const { stdout } = await execFileAsync(
      process.env.FFPROBE_PATH ?? '/usr/bin/ffprobe',
      ['-v', 'quiet', '-print_format', 'json', '-show_streams', '-show_format', localPath],
      { timeout: 30000, maxBuffer: 10 * 1024 * 1024 },
    );

    const parsed = JSON.parse(stdout) as FfprobeOutput;
    const video = parsed.streams?.find((stream) => stream.codec_type === 'video');
    const audio = parsed.streams?.find((stream) => stream.codec_type === 'audio');

    if (!video || !parsed.format) {
      throw new Error('Missing video stream or format metadata');
    }

    return {
      duration: Number(parsed.format.duration ?? 0),
      width: video.width ?? 0,
      height: video.height ?? 0,
      fps: parseFps(video.avg_frame_rate ?? video.r_frame_rate),
      hasAudio: Boolean(audio),
      audioSampleRate: audio?.sample_rate ? Number(audio.sample_rate) : null,
      size: Number(parsed.format.size ?? 0),
      format: parsed.format.format_name ?? '',
    };
  } catch {
    throw new Error(`Invalid video file: ${localPath}`);
  }
}
