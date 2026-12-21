import express, { Express } from "express";
import { storagePutPublic } from "../storage";

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_BYTES = 30 * 1024 * 1024; // 30 MB

function extensionForMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
    case "image/jpg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    case "video/mp4":
      return "mp4";
    case "video/webm":
      return "webm";
    case "video/quicktime":
      return "mov";
    default:
      return "bin";
  }
}

function sanitizeBaseName(rawName: string): string {
  const decoded = (() => {
    try {
      return decodeURIComponent(rawName);
    } catch {
      return rawName;
    }
  })();
  const withoutExt = decoded.replace(/\.[^.]+$/, "");
  const clean = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return clean || "media";
}

export function registerMediaUploadRoute(app: Express) {
  app.post(
    "/api/media/upload",
    express.raw({
      type: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
        "video/mp4",
        "video/webm",
        "video/quicktime",
      ],
      limit: "31mb",
    }),
    async (req, res) => {
      try {
        const rawMime = (req.headers["content-type"] || "")
          .split(";")[0]
          .trim()
          .toLowerCase();

        const isImage = ALLOWED_IMAGE_MIMES.has(rawMime);
        const isVideo = ALLOWED_VIDEO_MIMES.has(rawMime);

        if (!isImage && !isVideo) {
          res.status(400).json({
            error:
              "Unsupported media format. Upload JPG, PNG, WebP, GIF images or MP4, WebM, MOV short videos.",
          });
          return;
        }

        const buffer = Buffer.isBuffer(req.body) ? req.body : null;
        if (!buffer || buffer.length === 0) {
          res.status(400).json({ error: "Empty upload payload." });
          return;
        }

        const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
        if (buffer.length > maxBytes) {
          res.status(413).json({
            error: isVideo
              ? "Video exceeds 30 MB limit. Trim or compress the clip and try again."
              : "Photo exceeds 15 MB limit.",
          });
          return;
        }

        const rawFileName = String(req.headers["x-file-name"] || "upload");
        const baseName = sanitizeBaseName(rawFileName);
        const ext = extensionForMime(rawMime);
        const relKey = `cards/uploads/${baseName}.${ext}`;

        const uploaded = await storagePutPublic(relKey, buffer, rawMime);

        res.status(201).json({
          key: uploaded.key,
          url: uploaded.url,
          mediaType: isVideo ? "video" : "image",
          mimeType: rawMime,
          size: buffer.length,
        });
      } catch (error) {
        console.error("[Media Upload] Error:", error);
        res.status(500).json({
          error:
            error instanceof Error
              ? error.message
              : "Failed to upload media to cloud storage.",
        });
      }
    },
  );
}
