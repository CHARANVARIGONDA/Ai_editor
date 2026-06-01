"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeReelFinal = encodeReelFinal;
exports.generateThumbnail = generateThumbnail;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_child_process_1 = require("node:child_process");
const probe_1 = require("./probe");
function parseFfmpegTime(value) {
    const match = value.match(/(\d{2}):(\d{2}):(\d{2})\.(\d{2})/);
    if (!match)
        return 0;
    const [, hours, minutes, seconds, centiseconds] = match;
    return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds) + Number(centiseconds) / 100;
}
function escapeSubtitlePath(filePath) {
    return filePath.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
}
async function encodeReelFinal(inputPath, captionPath, outputPath, onProgress) {
    node_fs_1.default.mkdirSync(node_path_1.default.dirname(outputPath), { recursive: true });
    const metadata = await (0, probe_1.probeVideo)(inputPath);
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
    await new Promise((resolve, reject) => {
        const child = (0, node_child_process_1.spawn)(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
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
                void Promise.resolve(onProgress(Math.min(100, Math.floor((parseFfmpegTime(match[1]) / metadata.duration) * 100))));
            }
        });
        child.on('error', (err) => {
            clearTimeout(timer);
            reject(err);
        });
        child.on('close', (code) => {
            clearTimeout(timer);
            if (code === 0)
                resolve();
            else
                reject(new Error(`FFmpeg encode failed with code ${code}: ${stderr}`));
        });
    });
}
async function generateThumbnail(videoPath, timeSeconds, outputPath) {
    node_fs_1.default.mkdirSync(node_path_1.default.dirname(outputPath), { recursive: true });
    await new Promise((resolve, reject) => {
        const args = [
            '-ss', String(timeSeconds),
            '-i', videoPath,
            '-vframes', '1',
            '-vf', 'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black',
            '-q:v', '2',
            '-y',
            outputPath,
        ];
        const child = (0, node_child_process_1.spawn)(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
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
            if (code === 0)
                resolve();
            else
                reject(new Error(`FFmpeg thumbnail failed with code ${code}: ${stderr}`));
        });
    });
}
