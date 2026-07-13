import { createHmac } from "crypto";
import { logger } from "./logger";

const SESSION_SECRET = process.env.SESSION_SECRET || "flowai-dev-secret-change-in-production";

export function hashPassword(password: string): string {
  return createHmac("sha256", SESSION_SECRET).update(password).digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  const inputHash = hashPassword(password);
  return inputHash === hash;
}

export function generateToken(userId: number): string {
  const payload = `${userId}:${Date.now()}`;
  const signature = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  return Buffer.from(`${payload}:${signature}`).toString("base64url");
}

export function verifyToken(token: string): number | null {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(":");
    if (parts.length !== 3) return null;

    const [userIdStr, timestamp, signature] = parts;
    const payload = `${userIdStr}:${timestamp}`;
    const expectedSig = createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");

    if (signature !== expectedSig) return null;

    const userId = parseInt(userIdStr, 10);
    if (isNaN(userId)) return null;

    return userId;
  } catch {
    return null;
  }
}
