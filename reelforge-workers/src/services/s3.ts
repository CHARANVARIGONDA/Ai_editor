import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import logger from '../utils/logger';

const s3 = new S3Client({ region: process.env.AWS_REGION });

export async function downloadFromS3(bucket: string, key: string, localPath: string): Promise<void> {
  logger.log('s3', 'download', `Downloading s3://${bucket}/${key} -> ${localPath}`);
  fs.mkdirSync(path.dirname(localPath), { recursive: true });

  const result = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (!result.Body) {
    throw new Error(`S3 object has no body: s3://${bucket}/${key}`);
  }

  const body = result.Body instanceof Readable ? result.Body : Readable.fromWeb(result.Body as never);
  await pipeline(body, fs.createWriteStream(localPath));
}

export async function uploadToS3(localPath: string, bucket: string, key: string, contentType: string): Promise<string> {
  logger.log('s3', 'upload', `Uploading ${localPath} -> s3://${bucket}/${key}`);
  await s3.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: fs.readFileSync(localPath),
    ContentType: contentType,
  }));

  const baseUrl = process.env.CLOUDFRONT_BASE_URL ?? '';
  return `${baseUrl.replace(/\/$/, '')}/${key}`;
}
