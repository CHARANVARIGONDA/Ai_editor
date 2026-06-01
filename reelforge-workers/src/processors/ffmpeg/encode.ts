import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { probeVideo } from './probe';

function parseFfmpegTime(value: string): number {
  const match = value.match(/(\d{2}):(\d{2}):(\d{2})\.(\d{2})/);
  if (!match) return 0;
  const [, hours, minutes, seconds, centiseconds] = match;
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds) + Number(centiseconds) / 100;
}

function escapeSubtitlePath(filePath: string): string {
  return filePath.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
}

export async function encodeReelFinal(
  inputPath: string,
  captionPath: string | null,
  outputPath: string,
  onProgress: (pct: number) => void | Promise<void>,
): Promise<void> {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const metadata = await probeVideo(inputPath);
  let vf = 'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black';
  if (captionPath) {
    vf += `,subtitles=${escapeSubtitlePath(captionPath)}:force_style='FontName=Arial,FontSize=52,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=3,Alignment=2,MarginV=80'`;
  }

  const args = [
    '-i', inputPath,
    '-vf', vf,
    '-c:v', 'libx264',
    '-crf', '18',
    '-preset', 'slow',
    '-profile:v', 'high',
    '-level', '4.2',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-ar', '44100',
    '-movflags', '+faststart',
    '-y',
    outputPath,
  ];

  await new Promise<void>((resolve, reject) => {
    const child = spawn(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`FFmpeg encode timed out for ${outputPath}`));
    }, 600000);

    child.stderr.on('data', (chunk) => {
      const text = String(chunk);
      stderr += text;
      const match = text.match(/time=(\d{2}:\d{2}:\d{2}\.\d{2})/);
      if (match && metadata.duration > 0) {
        void Promise.resolve(onProgress(Math.min(100, Math.floor((parseFfmpegTime(match[1]!) / metadata.duration) * 100))));
      }
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg encode failed with code ${code}: ${stderr}`));
    });
  });
}

export async function generateThumbnail(videoPath: string, timeSeconds: number, outputPath: string): Promise<void> {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  await new Promise<void>((resolve, reject) => {
    const args = [
      '-ss', String(timeSeconds),
      '-i', videoPath,
      '-vframes', '1',
      '-vf', 'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black',
      '-q:v', '2',
      '-y',
      outputPath,
    ];
    const child = spawn(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`FFmpeg thumbnail timed out for ${outputPath}`));
    }, 30000);

    child.stderr.on('data', (chunk) => { stderr += String(chunk); });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg thumbnail failed with code ${code}: ${stderr}`));
    });
  });
}
