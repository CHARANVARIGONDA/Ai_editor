"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateHooks = generateHooks;
const zod_1 = require("zod");
const openai_1 = require("../../services/openai");
const retry_1 = require("../../utils/retry");
const hooksSchema = zod_1.z.object({
    hooks: zod_1.z.array(zod_1.z.string()),
    hashtags: zod_1.z.array(zod_1.z.string()),
    cta: zod_1.z.string(),
});
async function generateHooks(transcription, mood) {
    const transcript = transcription.segments.map((segment) => segment.text).join(' ');
    const content = await (0, retry_1.retry)(async () => (0, openai_1.chatComplete)([
        { role: 'system', content: 'You are a viral content strategist for TikTok and Instagram Reels.' },
        {
            role: 'user',
            content: `Given this video transcript and mood, generate:
- 5 viral hook phrases (first 3 seconds caption to hook viewers, under 8 words each)
- 15 trending hashtags relevant to content (without # symbol)
- 1 strong call-to-action phrase
Return ONLY valid JSON: { hooks: string[], hashtags: string[], cta: string }

Mood: ${mood}
Transcript: ${transcript}`,
        },
    ], { type: 'json_object' }), 3, 2000);
    return hooksSchema.parse(JSON.parse(content));
}
