import crypto from "crypto";

// Unambiguous uppercase alphanumeric alphabet (excludes 0, O, 1, I, L)
const SAFE_CHARS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function generateTrackingNumber(prefix: "KJ" | "AP"): string {
  const year = new Date().getFullYear();
  const bytes = crypto.randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += SAFE_CHARS[bytes[i] % SAFE_CHARS.length];
  }
  return `${prefix}-${year}-${suffix}`;
}

export function extractLast4Digits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.slice(-4);
}

function getTrackingSecret(): string {
  const secret = process.env.TRACKING_HASH_SECRET;
  if (secret && secret.length >= 16) return secret;
  // Deterministic fallback ONLY for local unconfigured development.
  if (process.env.NODE_ENV === "production") {
    throw new Error("TRACKING_HASH_SECRET must be set in production.");
  }
  return "dev-only-kaizuri-tracking-secret-change-in-prod";
}

export function hashVerificationSecret(
  trackingNumber: string,
  secretDigits: string
): string {
  const normalized = `${trackingNumber.trim().toUpperCase()}:${secretDigits.trim()}`;
  return crypto
    .createHmac("sha256", getTrackingSecret())
    .update(normalized)
    .digest("hex");
}

export function verifyTrackingSecret(
  trackingNumber: string,
  secretDigits: string,
  expectedHash: string
): boolean {
  const actual = hashVerificationSecret(trackingNumber, secretDigits);
  const actualBuf = Buffer.from(actual, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}
