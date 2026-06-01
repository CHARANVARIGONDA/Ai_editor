import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

export async function cutClip(inputPath: string, startTime: number, endTime: number, outputPath: string): Promise<void> {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const duration = Math.max(0, endTime - startTime);
  const args = ['-ss', String(startTime), '-i', inputPath, '-t', String(duration), '-c', 'copy', '-y', outputPath];

  await new Promise<void>((resolve, reject) => {
    const child = spawn(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`FFmpeg cut timed out for ${outputPath}`));
    }, 120000);

    child.stderr.on('data', (chunk) => { stderr += String(chunk); });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg cut failed with code ${code}: ${stderr}`));
    });
  });
}
