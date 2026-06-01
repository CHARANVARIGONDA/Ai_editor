"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cutClip = cutClip;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_child_process_1 = require("node:child_process");
async function cutClip(inputPath, startTime, endTime, outputPath) {
    node_fs_1.default.mkdirSync(node_path_1.default.dirname(outputPath), { recursive: true });
    const duration = Math.max(0, endTime - startTime);
    const args = ['-ss', String(startTime), '-i', inputPath, '-t', String(duration), '-c', 'copy', '-y', outputPath];
    await new Promise((resolve, reject) => {
        const child = (0, node_child_process_1.spawn)(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
        let stderr = '';
        const timer = setTimeout(() => {
            child.kill('SIGKILL');
            reject(new Error(`FFmpeg cut timed out for ${outputPath}`));
        }, 120000);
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
                reject(new Error(`FFmpeg cut failed with code ${code}: ${stderr}`));
        });
    });
}
