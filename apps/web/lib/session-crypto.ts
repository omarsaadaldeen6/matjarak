import { EncryptJWT, jwtDecrypt } from "jose";
import type { SessionPayload } from "./session-config";

function keyBytes(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters");
  }
  return new TextEncoder().encode(secret).slice(0, 32);
}

export async function encryptSession(payload: SessionPayload): Promise<string> {
  return new EncryptJWT({ ...payload })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(`${30 * 24 * 60 * 60}s`)
    .encrypt(keyBytes());
}

export async function decryptSession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtDecrypt(token, keyBytes(), {
      clockTolerance: 30,
    });
    const data = payload as unknown as SessionPayload;
    if (!data.at || !data.rt || !data.uid) return null;
    return {
      at: String(data.at),
      rt: String(data.rt),
      uid: String(data.uid),
      email: String(data.email ?? ""),
      name: String(data.name ?? ""),
      role: data.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "USER",
      verified: Boolean(data.verified),
    };
  } catch {
    return null;
  }
}