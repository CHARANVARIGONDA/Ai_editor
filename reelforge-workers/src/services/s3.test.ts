import { Readable } from 'node:stream';
import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendMock = vi.fn();

vi.mock('@aws-sdk/client-s3', () => {
  class GetObjectCommand {
    public input: unknown;
    constructor(input: unknown) {
      this.input = input;
    }
  }

  class PutObjectCommand {
    public input: unknown;
    constructor(input: unknown) {
      this.input = input;
    }
  }

  class S3Client {
    send = sendMock;
  }

  return { GetObjectCommand, PutObjectCommand, S3Client };
});

describe('s3 service', () => {
  const tmpDir = path.join(process.cwd(), '.tmp-tests');

  beforeEach(() => {
    sendMock.mockReset();
    fs.rmSync(tmpDir, { recursive: true, force: true });
    fs.mkdirSync(tmpDir, { recursive: true });
    process.env.CLOUDFRONT_BASE_URL = 'https://cdn.example.com';
  });

  it('downloads an S3 object stream to a local file', async () => {
    sendMock.mockResolvedValueOnce({ Body: Readable.from(['hello']) });
    const { downloadFromS3 } = await import('./s3.js');
    const localPath = path.join(tmpDir, 'nested', 'file.txt');

    await downloadFromS3('bucket', 'key.txt', localPath);

    expect(fs.readFileSync(localPath, 'utf8')).toBe('hello');
    expect(sendMock).toHaveBeenCalledTimes(1);
  });

  it('uploads a local file and returns the CloudFront URL', async () => {
    sendMock.mockResolvedValueOnce({});
    const { uploadToS3 } = await import('./s3.js');
    const localPath = path.join(tmpDir, 'upload.txt');
    fs.writeFileSync(localPath, 'body');

    const url = await uploadToS3(localPath, 'bucket', 'exports/file.txt', 'text/plain');

    expect(url).toBe('https://cdn.example.com/exports/file.txt');
    expect(sendMock).toHaveBeenCalledTimes(1);
  });
});
