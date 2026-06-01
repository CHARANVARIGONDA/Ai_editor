import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

function escapeConcatPath(filePath: string): string {
  return filePath.replace(/'/g, "'\\''");
}

export async function assembleClips(clipPaths: string[], outputPath: string): Promise<void> {
  if (clipPaths.length === 0) {
    throw new Error('Cannot assemble reel with no clips');
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const concatPath = path.join(path.dirname(outputPath), 'concat.txt');
  fs.writeFileSync(concatPath, clipPaths.map((clipPath) => `file '${escapeConcatPath(clipPath)}'`).join('\n'));

  await new Promise<void>((resolve, reject) => {
    const args = ['-f', 'concat', '-safe', '0', '-i', concatPath, '-c', 'copy', '-y', outputPath];
    const child = spawn(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`FFmpeg assemble timed out for ${outputPath}`));
    }, 300000);

    child.stderr.on('data', (chunk) => { stderr += String(chunk); });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg assemble failed with code ${code}: ${stderr}`));
    });
  });
}
