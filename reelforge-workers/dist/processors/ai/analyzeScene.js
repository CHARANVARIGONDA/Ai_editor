"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeScene = analyzeScene;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_child_process_1 = require("node:child_process");
const zod_1 = require("zod");
const openai_1 = __importDefault(require("../../services/openai"));
const retry_1 = require("../../utils/retry");
const editDecisionSchema = zod_1.z.object({
    clips: zod_1.z.array(zod_1.z.object({
        startTime: zod_1.z.number(),
        endTime: zod_1.z.number(),
        reason: zod_1.z.string(),
        energyScore: zod_1.z.number(),
    })),
    overallMood: zod_1.z.string(),
    paceStyle: zod_1.z.enum(['fast', 'medium', 'slow']),
    recommendedMusic: zod_1.z.object({
        mood: zod_1.z.string(),
        bpm: zod_1.z.number(),
        energy: zod_1.z.string(),
    }),
    hooks: zod_1.z.array(zod_1.z.string()),
    titles: zod_1.z.array(zod_1.z.string()),
    hashtags: zod_1.z.array(zod_1.z.string()),
});
async function extractFrames(videoPath, metadata, jobId) {
    const dir = node_path_1.default.join(process.env.TMP_DIR ?? '/tmp/reelforge', jobId);
    node_fs_1.default.mkdirSync(dir, { recursive: true });
    const interval = Math.max(1, Math.floor(metadata.duration / 8));
    const pattern = node_path_1.default.join(dir, 'frame%d.jpg');
    await new Promise((resolve, reject) => {
        const args = ['-i', videoPath, '-vf', `fps=1/${interval}`, '-vframes', '8', '-y', pattern];
        const child = (0, node_child_process_1.spawn)(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
        let stderr = '';
        child.stderr.on('data', (chunk) => { stderr += String(chunk); });
        child.on('error', reject);
        child.on('close', (code) => {
            if (code === 0)
                resolve();
            else
                reject(new Error(`Frame extraction failed with code ${code}: ${stderr}`));
        });
    });
    return Array.from({ length: 8 }, (_, index) => node_path_1.default.join(dir, `frame${index + 1}.jpg`)).filter(node_fs_1.default.existsSync);
}
function extractJson(text) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) {
        throw new Error('AI scene analysis did not return JSON');
    }
    return text.slice(start, end + 1);
}
async function analyzeScene(videoPath, metadata, transcription, options, jobId) {
    const frames = await extractFrames(videoPath, metadata, jobId);
    try {
        const imageBlocks = frames.map((framePath) => ({
            type: 'image_url',
            image_url: { url: `data:image/jpeg;base64,${node_fs_1.default.readFileSync(framePath).toString('base64')}` },
        }));
        const system = `You are an expert viral short-form video editor for Instagram Reels and TikTok.
Analyze the video frames and transcript carefully.
Select the most engaging clips that total approximately ${options.targetDuration} seconds.
Prioritize: strong emotional moments, clear speech, high energy visuals, hooks.
Return ONLY a valid JSON object with NO other text matching this exact schema:
{
  clips: [{ startTime: number, endTime: number, reason: string, energyScore: number }],
  overallMood: string,
  paceStyle: 'fast' | 'medium' | 'slow',
  recommendedMusic: { mood: string, bpm: number, energy: string },
  hooks: string[],
  titles: string[],
  hashtags: string[]
}
hooks must be 3 viral hook phrases under 10 words each.
titles must be 3 catchy titles under 8 words each.
hashtags must be exactly 10 relevant hashtags without the # symbol.`;
        const transcriptText = transcription.segments.map((segment) => `[${segment.start}-${segment.end}] ${segment.text}`).join('\n');
        const response = await (0, retry_1.retry)(async () => openai_1.default.chat.completions.create({
            model: 'gpt-4o',
            max_tokens: 4000,
            messages: [
                { role: 'system', content: system },
                {
                    role: 'user',
                    content: [
                        ...imageBlocks,
                        {
                            type: 'text',
                            text: `Transcript:\n${transcriptText}\n\nDuration: ${metadata.duration}s\nStyle: ${options.style}\nMusic mood: ${options.musicMood}`,
                        },
                    ],
                },
            ],
        }), 3, 5000);
        const content = response.choices[0]?.message.content ?? '';
        return editDecisionSchema.parse(JSON.parse(extractJson(content)));
    }
    finally {
        await Promise.all(frames.map((frame) => node_fs_1.default.promises.rm(frame, { force: true })));
    }
}
