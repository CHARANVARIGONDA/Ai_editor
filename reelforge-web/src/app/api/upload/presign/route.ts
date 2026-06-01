import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { assets } from "@/lib/db/schema";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";

const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Please sign in before uploading media." }, { status: 401 });

  try {
    const { projectId, filename, contentType, fileSize } = await req.json();

    if (!projectId || !filename || !contentType || typeof fileSize !== "number") {
      return NextResponse.json({ error: "Missing upload details. Choose a valid file and retry." }, { status: 400 });
    }

    if (fileSize > 5 * 1024 * 1024 * 1024) {
      return NextResponse.json({ error: "This file is larger than the 5GB upload limit." }, { status: 413 });
    }

    const allowedTypes = [
      'video/mp4', 'video/mov', 'video/quicktime', 'video/webm', 'video/x-msvideo',
      'image/jpeg', 'image/png',
      'audio/mpeg', 'audio/wav', 'audio/wave', 'audio/x-wav', 'audio/mp3'
    ];
    if (!allowedTypes.includes(contentType)) {
      return NextResponse.json({ error: "Unsupported media type. Use mp4, mov, avi, webm, png, jpg, jpeg, mp3, or wav." }, { status: 415 });
    }

    const s3Key = `uploads/${session.user.id}/${projectId}/${Date.now()}-${filename}`;
    const s3Bucket = process.env.AWS_S3_BUCKET_RAW!;

    const command = new PutObjectCommand({
      Bucket: s3Bucket,
      Key: s3Key,
      ContentType: contentType,
    });

    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });

    let assetType = "raw_media";
    if (contentType.startsWith("video/")) assetType = "raw_video";
    else if (contentType.startsWith("image/")) assetType = "raw_image";
    else if (contentType.startsWith("audio/")) assetType = "raw_audio";

    const [asset] = await db.insert(assets).values({
      projectId,
      type: assetType,
      s3Key,
      s3Bucket,
    }).returning();

    return NextResponse.json({ presignedUrl, s3Key, assetId: asset.id, maxFileSize: 5 * 1024 * 1024 * 1024 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Upload service is temporarily unavailable. Your media was not lost; retry in a moment." }, { status: 500 });
  }
}
