"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateVoiceover = generateVoiceover;
const elevenlabs_1 = require("../../services/elevenlabs");
const logger_1 = __importDefault(require("../../utils/logger"));
async function generateVoiceover(hooks, outputPath) {
    const hook = hooks[0] ?? '';
    await (0, elevenlabs_1.generateVoiceover)(hook, outputPath);
    logger_1.default.log('voiceover', 'ai', `Voiceover created for hook: ${hook}`);
}
