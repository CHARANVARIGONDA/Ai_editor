"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.probeVideo = probeVideo;
const node_child_process_1 = require("node:child_process");
const node_util_1 = require("node:util");
const execFileAsync = (0, node_util_1.promisify)(node_child_process_1.execFile);
function parseFps(rate) {
    if (!rate || rate === '0/0')
        return 0;
    const [num, den] = rate.split('/').map(Number);
    if (!Number.isFinite(num))
        return 0;
    if (!den)
        return num;
    return num / den;
}
async function probeVideo(localPath) {
    try {
        const { stdout } = await execFileAsync(process.env.FFPROBE_PATH ?? '/usr/bin/ffprobe', ['-v', 'quiet', '-print_format', 'json', '-show_streams', '-show_format', localPath], { timeout: 30000, maxBuffer: 10 * 1024 * 1024 });
        const parsed = JSON.parse(stdout);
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
    }
    catch {
        throw new Error(`Invalid video file: ${localPath}`);
    }
}
