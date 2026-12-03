import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { SessionResponseDto } from "@matjarak/shared";
import {
  SESSION_COOKIE,
  STORE_COOKIE,
  sessionCookieOptions,
  storeCookieOptions,
  type SessionPayload,
} from "./session-config";

export async function readSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { decryptSession } = await import("./session-crypto");
  return decryptSession(token);
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await readSession();
  if (!session) redirect("/login");
  return session;
}

export async function saveSession(response: SessionResponseDto): Promise<void> {
  const payload: SessionPayload = {
    at: response.accessToken,
    rt: response.refreshToken,
    uid: response.user.id,
    email: response.user.email,
    name: response.user.fullName,
    role: response.user.platformRole,
    verified: response.user.emailVerifiedAt !== null,
  };
  const { encryptSession } = await import("./session-crypto");
  const token = await encryptSession(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(STORE_COOKIE);
}

export async function getActiveStoreId(): Promise<string | null> {
  const store = await cookies();
  return store.get(STORE_COOKIE)?.value ?? null;
}

export async function setActiveStoreId(storeId: string): Promise<void> {
  const store = await cookies();
  store.set(STORE_COOKIE, storeId, storeCookieOptions());
}