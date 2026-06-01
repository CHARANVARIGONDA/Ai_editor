"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.downloadFromS3 = downloadFromS3;
exports.uploadToS3 = uploadToS3;
const client_s3_1 = require("@aws-sdk/client-s3");
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_stream_1 = require("node:stream");
const promises_1 = require("node:stream/promises");
const logger_1 = __importDefault(require("../utils/logger"));
const s3 = new client_s3_1.S3Client({ region: process.env.AWS_REGION });
async function downloadFromS3(bucket, key, localPath) {
    logger_1.default.log('s3', 'download', `Downloading s3://${bucket}/${key} -> ${localPath}`);
    node_fs_1.default.mkdirSync(node_path_1.default.dirname(localPath), { recursive: true });
    const result = await s3.send(new client_s3_1.GetObjectCommand({ Bucket: bucket, Key: key }));
    if (!result.Body) {
        throw new Error(`S3 object has no body: s3://${bucket}/${key}`);
    }
    const body = result.Body instanceof node_stream_1.Readable ? result.Body : node_stream_1.Readable.fromWeb(result.Body);
    await (0, promises_1.pipeline)(body, node_fs_1.default.createWriteStream(localPath));
}
async function uploadToS3(localPath, bucket, key, contentType) {
    logger_1.default.log('s3', 'upload', `Uploading ${localPath} -> s3://${bucket}/${key}`);
    await s3.send(new client_s3_1.PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: node_fs_1.default.readFileSync(localPath),
        ContentType: contentType,
    }));
    const baseUrl = process.env.CLOUDFRONT_BASE_URL ?? '';
    return `${baseUrl.replace(/\/$/, '')}/${key}`;
}
