"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.transcribeAudio = transcribeAudio;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_child_process_1 = require("node:child_process");
const openai_1 = __importDefault(require("../../services/openai"));
const retry_1 = require("../../utils/retry");
const logger_1 = __importDefault(require("../../utils/logger"));
async function extractAudio(videoPath, audioPath) {
    node_fs_1.default.mkdirSync(node_path_1.default.dirname(audioPath), { recursive: true });
    await new Promise((resolve, reject) => {
        const args = ['-i', videoPath, '-vn', '-acodec', 'pcm_s16le', '-ar', '16000', '-ac', '1', '-y', audioPath];
        const child = (0, node_child_process_1.spawn)(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
        let stderr = '';
        child.stderr.on('data', (chunk) => { stderr += String(chunk); });
        child.on('error', reject);
        child.on('close', (code) => {
            if (code === 0)
                resolve();
            else
                reject(new Error(`Audio extraction failed with code ${code}: ${stderr}`));
        });
    });
}
async function transcribeAudio(videoPath, jobId) {
    const audioPath = node_path_1.default.join(process.env.TMP_DIR ?? '/tmp/reelforge', jobId, 'audio.wav');
    logger_1.default.log(jobId, 'transcribe', 'Starting audio extraction');
    await extractAudio(videoPath, audioPath);
    try {
        const response = await (0, retry_1.retry)(async () => openai_1.default.audio.transcriptions.create({
            model: 'whisper-1',
            file: node_fs_1.default.createReadStream(audioPath),
            response_format: 'verbose_json',
            timestamp_granularities: ['word', 'segment'],
        }), 3, 3000);
        return {
            fullText: response.text ?? '',
            segments: (response.segments ?? []).map((segment) => ({
                start: segment.start ?? 0,
                end: segment.end ?? 0,
                text: segment.text ?? '',
                words: (segment.words ?? []).map((word) => ({
                    word: word.word ?? '',
                    start: word.start ?? 0,
                    end: word.end ?? 0,
                })),
            })),
        };
    }
    finally {
        await node_fs_1.default.promises.rm(audioPath, { force: true });
    }
}
