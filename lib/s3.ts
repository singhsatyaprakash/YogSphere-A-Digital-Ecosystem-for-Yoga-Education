import "server-only";

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * S3 is the private origin bucket for course videos. Objects are never public;
 * students only ever receive short-lived CloudFront signed URLs (see lib/cloudfront).
 * Admin uploads go straight to S3 via presigned PUT URLs generated here.
 *
 * The media picker browses the whole bucket as a folder tree (see listBucket),
 * so object keys can live under any prefix — the CloudFront distribution serves
 * the bucket root and the signer appends the key verbatim.
 */

const UPLOAD_URL_TTL = 300; // seconds a presigned upload URL stays valid
const LIST_MAX_KEYS = 1000; // S3 caps a single ListObjectsV2 page at 1000

/** Strip leading slashes; ensure a single trailing slash when non-empty. */
function normalizePrefix(prefix: string): string {
  const trimmed = prefix.replace(/^\/+/, "");
  if (!trimmed) return "";
  return trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
}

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

/** A file object at the current folder level. */
export interface S3File {
  key: string;
  title: string;
  size: number;
  lastModified: string;
}

/** A subfolder (S3 CommonPrefix) at the current level. */
export interface S3Folder {
  prefix: string; // full prefix incl. trailing slash, e.g. "videos/abc/"
  name: string; // last path segment, e.g. "abc"
}

/** One level of the bucket, as returned to the media browser. */
export interface S3Listing {
  prefix: string; // the folder currently listed ("" = bucket root)
  parentPrefix: string | null; // null at the root
  folders: S3Folder[];
  files: S3File[];
  nextToken?: string;
}

/** The parent prefix of a folder, or null when already at the root. */
function parentOf(prefix: string): string | null {
  if (!prefix) return null;
  const trimmed = prefix.replace(/\/$/, ""); // drop trailing slash
  const cut = trimmed.lastIndexOf("/");
  return cut === -1 ? "" : trimmed.slice(0, cut + 1);
}

/**
 * Generate a presigned PUT URL so the browser can upload a video directly to S3.
 * The object lands in `prefix` (the folder currently open in the picker; "" = bucket
 * root). Returns the URL plus the object key (`filePath`) to persist on the lesson.
 * Note: uploading a same-named file into the same folder overwrites it.
 */
export async function createUploadUrl(
  filename: string,
  contentType: string,
  prefix = ""
): Promise<{ uploadUrl: string; filePath: string }> {
  if (!contentType.startsWith("video/")) {
    throw new Error("Only video files can be uploaded");
  }
  const { bucket } = s3Config();
  const safeName = (filename || "video.mp4").replace(/[^\w.\-]+/g, "_");
  const filePath = `${normalizePrefix(prefix)}${safeName}`;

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

/**
 * List a single level of the bucket as a folder tree. Uses Delimiter "/" so S3
 * returns immediate subfolders (CommonPrefixes) and files (Contents) at `prefix`,
 * rather than every object recursively. `prefix` "" lists the bucket root.
 */
export async function listBucket({
  prefix = "",
  token,
}: {
  prefix?: string;
  token?: string;
}): Promise<S3Listing> {
  const { bucket } = s3Config();
  const normalized = normalizePrefix(prefix);
  const res = await s3Client().send(
    new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: normalized || undefined,
      Delimiter: "/",
      MaxKeys: LIST_MAX_KEYS,
      ContinuationToken: token || undefined,
    })
  );

  const folders: S3Folder[] = (res.CommonPrefixes ?? [])
    .map((c) => c.Prefix)
    .filter((p): p is string => Boolean(p))
    .map((p) => ({ prefix: p, name: p.replace(/\/$/, "").split("/").pop() ?? p }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const files: S3File[] = (res.Contents ?? [])
    // Drop the folder-placeholder object (the prefix itself / any zero-byte key
    // ending in "/") — it isn't a real file.
    .filter((o) => o.Key && o.Key !== normalized && !o.Key.endsWith("/"))
    .map((o) => {
      const key = o.Key as string;
      return {
        key,
        title: key.slice(key.lastIndexOf("/") + 1),
        size: o.Size ?? 0,
        lastModified: (o.LastModified ?? new Date(0)).toISOString(),
      };
    })
    .sort((a, b) => b.lastModified.localeCompare(a.lastModified));

  return {
    prefix: normalized,
    parentPrefix: parentOf(normalized),
    folders,
    files,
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

/**
 * Upload a student profile image straight to S3 from the server (bytes arrive
 * via a multipart POST to our route, so they never bypass our validation).
 */
export async function uploadProfileImage(
  key: string,
  contentType: string,
  body: Buffer
): Promise<void> {
  const { bucket } = s3Config();
  await s3Client().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
}

/** Fetch a profile image object as a web stream + content type for the proxy route. */
export async function getProfileImageObject(
  key: string
): Promise<{ body: ReadableStream; contentType: string }> {
  const { bucket } = s3Config();
  const obj = await s3Client().send(
    new GetObjectCommand({ Bucket: bucket, Key: key })
  );
  return {
    body: obj.Body!.transformToWebStream(),
    contentType: obj.ContentType ?? "application/octet-stream",
  };
}
