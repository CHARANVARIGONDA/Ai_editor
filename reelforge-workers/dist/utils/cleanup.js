"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanupJob = cleanupJob;
const promises_1 = __importDefault(require("node:fs/promises"));
const node_path_1 = __importDefault(require("node:path"));
const logger_1 = __importDefault(require("./logger"));
async function cleanupJob(jobId) {
    const root = process.env.TMP_DIR ?? '/tmp/reelforge';
    const dir = node_path_1.default.join(root, jobId);
    await promises_1.default.rm(dir, { recursive: true, force: true });
    logger_1.default.log(jobId, 'cleanup', `Cleanup completed for ${dir}`);
}
