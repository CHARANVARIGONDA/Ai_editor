"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.assembleClips = assembleClips;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_child_process_1 = require("node:child_process");
function escapeConcatPath(filePath) {
    return filePath.replace(/'/g, "'\\''");
}
async function assembleClips(clipPaths, outputPath) {
    if (clipPaths.length === 0) {
        throw new Error('Cannot assemble reel with no clips');
    }
    node_fs_1.default.mkdirSync(node_path_1.default.dirname(outputPath), { recursive: true });
    const concatPath = node_path_1.default.join(node_path_1.default.dirname(outputPath), 'concat.txt');
    node_fs_1.default.writeFileSync(concatPath, clipPaths.map((clipPath) => `file '${escapeConcatPath(clipPath)}'`).join('\n'));
    await new Promise((resolve, reject) => {
        const args = ['-f', 'concat', '-safe', '0', '-i', concatPath, '-c', 'copy', '-y', outputPath];
        const child = (0, node_child_process_1.spawn)(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
        let stderr = '';
        const timer = setTimeout(() => {
            child.kill('SIGKILL');
            reject(new Error(`FFmpeg assemble timed out for ${outputPath}`));
        }, 300000);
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
                reject(new Error(`FFmpeg assemble failed with code ${code}: ${stderr}`));
        });
    });
}
