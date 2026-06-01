"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateThumbnail = generateThumbnail;
const axios_1 = __importDefault(require("axios"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const promises_1 = require("node:stream/promises");
const openai_1 = __importDefault(require("../../services/openai"));
const retry_1 = require("../../utils/retry");
async function generateThumbnail(hooks, mood, outputPath) {
    node_fs_1.default.mkdirSync(node_path_1.default.dirname(outputPath), { recursive: true });
    const prompt = `Create a vertical 9:16 thumbnail for a viral ${mood} social media reel.
The thumbnail should visually represent: '${hooks[0] ?? 'viral moment'}'.
Style: bold, eye-catching, high contrast, suitable for Instagram Reels or TikTok.
No text overlaid. Clean, professional, viral aesthetic.`;
    await (0, retry_1.retry)(async () => {
        const image = await openai_1.default.images.generate({
            model: 'dall-e-3',
            prompt,
            size: '1024x1792',
            quality: 'standard',
            n: 1,
        });
        const url = image.data?.[0]?.url;
        if (!url)
            throw new Error('DALL-E did not return an image URL');
        const response = await axios_1.default.get(url, { responseType: 'stream' });
        await (0, promises_1.pipeline)(response.data, node_fs_1.default.createWriteStream(outputPath));
    }, 2, 5000);
}
