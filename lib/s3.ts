import "server-only";

import { randomUUID } from "node:crypto";
import {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * S3 is the private origin bucket for course videos. Objects are never public;
 * students only ever receive short-lived CloudFront signed URLs (see lib/cloudfront).
 * Admin uploads go straight to S3 via presigned PUT URLs generated here.
 */

const VIDEO_PREFIX = "videos/";
const UPLOAD_URL_TTL = 300; // seconds a presigned upload URL stays valid

function s3Config() {
  const region = process.env.AWS_REGION;
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  if (!region || !bucket || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "S3 is not configured. Set AWS_REGION, S3_BUCKET, AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in .env.local"
    );
  }
  return { region, bucket, accessKeyId, secretAccessKey };
}

let cachedClient: S3Client | null = null;
function s3Client(): S3Client {
  if (cachedClient) return cachedClient;
  const { region, accessKeyId, secretAccessKey } = s3Config();
  cachedClient = new S3Client({
    region,
    credentials: { accessKeyId, secretAccessKey },
    // Don't fold a CRC32 checksum into presigned PUT URLs. The SDK computes it
    // over an empty body at signing time, so a browser PUT of the real bytes
    // would fail S3's checksum check. "WHEN_REQUIRED" keeps the URL plain.
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
  return cachedClient;
}

export interface S3VideoItem {
  key: string;
  title: string;
  size: number;
  lastModified: string;
}

/**
 * Generate a presigned PUT URL so the browser can upload a video directly to S3.
 * Returns the URL plus the object key (`filePath`) to persist on the lesson.
 */
export async function createUploadUrl(
  filename: string,
  contentType: string
): Promise<{ uploadUrl: string; filePath: string }> {
  if (!contentType.startsWith("video/")) {
    throw new Error("Only video files can be uploaded");
  }
  const { bucket } = s3Config();
  const safeName = (filename || "video.mp4").replace(/[^\w.\-]+/g, "_");
  const filePath = `${VIDEO_PREFIX}${randomUUID()}/${safeName}`;

  const uploadUrl = await getSignedUrl(
    s3Client(),
    new PutObjectCommand({
      Bucket: bucket,
      Key: filePath,
      ContentType: contentType,
    }),
    { expiresIn: UPLOAD_URL_TTL }
  );

  return { uploadUrl, filePath };
}

/** List uploaded videos in the bucket, optionally filtered by a search term. */
export async function listVideos({
  search = "",
  token,
}: {
  search?: string;
  token?: string;
}): Promise<{ items: S3VideoItem[]; nextToken?: string }> {
  const { bucket } = s3Config();
  const res = await s3Client().send(
    new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: VIDEO_PREFIX,
      MaxKeys: 100,
      ContinuationToken: token || undefined,
    })
  );

  const term = search.trim().toLowerCase();
  const items: S3VideoItem[] = (res.Contents ?? [])
    .filter((o) => o.Key && o.Key !== VIDEO_PREFIX)
    .map((o) => {
      const key = o.Key as string;
      return {
        key,
        title: key.slice(key.lastIndexOf("/") + 1),
        size: o.Size ?? 0,
        lastModified: (o.LastModified ?? new Date(0)).toISOString(),
      };
    })
    .filter((it) => (term ? it.title.toLowerCase().includes(term) : true))
    .sort((a, b) => b.lastModified.localeCompare(a.lastModified));

  return {
    items,
    nextToken: res.IsTruncated ? res.NextContinuationToken : undefined,
  };
}

/** Delete a video object. Not auto-wired; available for cleanup tooling. */
export async function deleteVideo(key: string): Promise<void> {
  const { bucket } = s3Config();
  await s3Client().send(
    new DeleteObjectCommand({ Bucket: bucket, Key: key })
  );
}
