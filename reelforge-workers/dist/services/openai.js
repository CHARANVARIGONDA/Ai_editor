"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatComplete = chatComplete;
const openai_1 = __importDefault(require("openai"));
const retry_1 = require("../utils/retry");
const openaiClient = new openai_1.default({ apiKey: process.env.OPENAI_API_KEY });
async function chatComplete(messages, responseFormat) {
    return (0, retry_1.retry)(async () => {
        const response = await openaiClient.chat.completions.create({
            model: 'gpt-4o',
            messages,
            max_tokens: 4000,
            response_format: responseFormat,
        });
        return response.choices[0]?.message.content ?? '';
    }, 3, 2000);
}
exports.default = openaiClient;
