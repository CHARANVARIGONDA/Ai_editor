"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateVoiceover = generateVoiceover;
const axios_1 = __importDefault(require("axios"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const promises_1 = require("node:stream/promises");
const logger_1 = __importDefault(require("../utils/logger"));
const defaultVoiceId = '21m00Tcm4TlvDq8ikWAM';
async function generateVoiceover(text, outputPath) {
    node_fs_1.default.mkdirSync(node_path_1.default.dirname(outputPath), { recursive: true });
    const response = await axios_1.default.post(`https://api.elevenlabs.io/v1/text-to-speech/${defaultVoiceId}`, {
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }, {
        headers: {
            'xi-api-key': process.env.ELEVENLABS_API_KEY ?? '',
            'Content-Type': 'application/json',
        },
        responseType: 'stream',
    });
    await (0, promises_1.pipeline)(response.data, node_fs_1.default.createWriteStream(outputPath));
    logger_1.default.log('elevenlabs', 'voiceover', `Voiceover generated -> ${outputPath}`);
}
