import { createHash } from "node:crypto";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hashIp(ip: string, salt: string): string {
  return sha256(`${salt}:${ip}`);
}

export function truncatedUserAgent(value: string | undefined): string | null {
  if (!value) return null;
  return value.slice(0, 400);
}