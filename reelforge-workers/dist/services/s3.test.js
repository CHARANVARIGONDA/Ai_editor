"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_stream_1 = require("node:stream");
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const vitest_1 = require("vitest");
const sendMock = vitest_1.vi.fn();
vitest_1.vi.mock('@aws-sdk/client-s3', () => {
    class GetObjectCommand {
        input;
        constructor(input) {
            this.input = input;
        }
    }
    class PutObjectCommand {
        input;
        constructor(input) {
            this.input = input;
        }
    }
    class S3Client {
        send = sendMock;
    }
    return { GetObjectCommand, PutObjectCommand, S3Client };
});
(0, vitest_1.describe)('s3 service', () => {
    const tmpDir = node_path_1.default.join(process.cwd(), '.tmp-tests');
    (0, vitest_1.beforeEach)(() => {
        sendMock.mockReset();
        node_fs_1.default.rmSync(tmpDir, { recursive: true, force: true });
        node_fs_1.default.mkdirSync(tmpDir, { recursive: true });
        process.env.CLOUDFRONT_BASE_URL = 'https://cdn.example.com';
    });
    (0, vitest_1.it)('downloads an S3 object stream to a local file', async () => {
        sendMock.mockResolvedValueOnce({ Body: node_stream_1.Readable.from(['hello']) });
        const { downloadFromS3 } = await import('./s3.js');
        const localPath = node_path_1.default.join(tmpDir, 'nested', 'file.txt');
        await downloadFromS3('bucket', 'key.txt', localPath);
        (0, vitest_1.expect)(node_fs_1.default.readFileSync(localPath, 'utf8')).toBe('hello');
        (0, vitest_1.expect)(sendMock).toHaveBeenCalledTimes(1);
    });
    (0, vitest_1.it)('uploads a local file and returns the CloudFront URL', async () => {
        sendMock.mockResolvedValueOnce({});
        const { uploadToS3 } = await import('./s3.js');
        const localPath = node_path_1.default.join(tmpDir, 'upload.txt');
        node_fs_1.default.writeFileSync(localPath, 'body');
        const url = await uploadToS3(localPath, 'bucket', 'exports/file.txt', 'text/plain');
        (0, vitest_1.expect)(url).toBe('https://cdn.example.com/exports/file.txt');
        (0, vitest_1.expect)(sendMock).toHaveBeenCalledTimes(1);
    });
});
