export type UploadBucket =
  | "public-notices"
  | "public-media"
  | "private-complaints"
  | "private-applications";

interface BucketRule {
  maxBytes: number;
  allowedMimes: readonly string[];
  allowedExtensions: readonly string[];
}

export const BUCKET_RULES: Record<UploadBucket, BucketRule> = {
  "public-notices": {
    maxBytes: 5 * 1024 * 1024,
    allowedMimes: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
    allowedExtensions: [".pdf", ".jpg", ".jpeg", ".png", ".webp"],
  },
  "public-media": {
    maxBytes: 3 * 1024 * 1024,
    allowedMimes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
  },
  "private-complaints": {
    maxBytes: 3 * 1024 * 1024,
    allowedMimes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
  },
  "private-applications": {
    maxBytes: 5 * 1024 * 1024,
    allowedMimes: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
    allowedExtensions: [".pdf", ".jpg", ".jpeg", ".png", ".webp"],
  },
};

function matchesMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;

  // PDF: %PDF-
  if (mime === "application/pdf") {
    return (
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }

  // JPEG: FF D8 FF
  if (mime === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (mime === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  // WebP: RIFF....WEBP
  if (mime === "image/webp") {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }

  return false;
}

export function validateFileUpload(
  bucket: UploadBucket,
  fileName: string,
  mimeType: string,
  bytes: Uint8Array
): { ok: true; ext: string } | { ok: false; messageBn: string; messageEn: string } {
  const rule = BUCKET_RULES[bucket];
  if (!rule) {
    return {
      ok: false,
      messageBn: "অবৈধ ফাইল বিভাগ।",
      messageEn: "Invalid upload bucket.",
    };
  }

  if (bytes.byteLength === 0 || bytes.byteLength > rule.maxBytes) {
    const maxMb = Math.round(rule.maxBytes / (1024 * 1024));
    return {
      ok: false,
      messageBn: `ফাইলের আকার সর্বোচ্চ ${maxMb} মেগাবাইট হতে হবে।`,
      messageEn: `File size must not exceed ${maxMb} MB.`,
    };
  }

  const lowerName = fileName.toLowerCase();
  const dotIdx = lowerName.lastIndexOf(".");
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx) : "";

  if (!rule.allowedExtensions.includes(ext)) {
    return {
      ok: false,
      messageBn: "এই ধরনের ফাইল আপলোড করা যাবে না। (অনুমোদিত: JPG, PNG, WebP বা PDF)",
      messageEn: "File extension is not allowed.",
    };
  }

  if (!rule.allowedMimes.includes(mimeType)) {
    return {
      ok: false,
      messageBn: "ফাইলের ফরম্যাট অনুমোদিত নয়।",
      messageEn: "MIME type is not allowed.",
    };
  }

  if (!matchesMagicBytes(bytes, mimeType)) {
    return {
      ok: false,
      messageBn: "ফাইলটি যাচাইয়ে ব্যর্থ হয়েছে। অনুগ্রহ করে সঠিক ছবি বা PDF আপলোড করুন।",
      messageEn: "File signature does not match declared MIME type.",
    };
  }

  return { ok: true, ext };
}
