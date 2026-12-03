import { headers } from "next/headers";
import type { ApiErrorBody } from "@matjarak/shared";

const API_BASE = (process.env.API_INTERNAL_URL ?? "http://127.0.0.1:4000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    message: string,
    public readonly details?: { field: string; message: string }[],
  ) {
    super(message);
  }
}

export class UnauthorizedError extends ApiError {
  constructor() {
    super("UNAUTHENTICATED", 401, "انتهت جلسة الدخول");
  }
}

export function apiUrl(path: string): string {
  return `${API_BASE}/api/v1${path}`;
}

async function clientRequestHeaders(): Promise<Record<string, string>> {
  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  const userAgent = requestHeaders.get("user-agent");
  return {
    ...(forwardedFor ? { "x-forwarded-for": forwardedFor } : {}),
    ...(userAgent ? { "user-agent": userAgent } : {}),
  };
}

async function parseError(response: Response): Promise<ApiError> {
  let body: ApiErrorBody | null = null;
  try {
    body = (await response.json()) as ApiErrorBody;
  } catch {
    // Non-JSON error body
  }
  if (response.status === 401) return new UnauthorizedError();
  return new ApiError(
    body?.error.code ?? "INTERNAL",
    response.status,
    body?.error.message ?? "حدث خطأ غير متوقع",
    body?.error.details,
  );
}

export async function apiFetchPublic<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(await clientRequestHeaders()),
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!response.ok) throw await parseError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function rawFetch(path: string, init: RequestInit, accessToken: string): Promise<Response> {
  return fetch(apiUrl(path), {
    ...init,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${accessToken}`,
      ...(await clientRequestHeaders()),
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
}

export interface AuthedFetchOptions {
  persistRefresh?: boolean;
  method?: string;
  body?: unknown;
}

export async function apiFetch<T>(path: string, options: AuthedFetchOptions = {}): Promise<T> {
  const { readSession } = await import("./session");
  let session = await readSession();
  if (!session) throw new UnauthorizedError();

  const init: RequestInit = {
    method: options.method ?? "GET",
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  };

  let response = await rawFetch(path, init, session.at);

  if (response.status === 401 && options.persistRefresh) {
    const next = await refreshServerSession(session.rt);
    if (!next) throw new UnauthorizedError();
    const { saveSession } = await import("./session");
    await saveSession(next);
    session = {
      at: next.accessToken,
      rt: next.refreshToken,
      uid: next.user.id,
      email: next.user.email,
      name: next.user.fullName,
      role: next.user.platformRole,
      verified: next.user.emailVerifiedAt !== null,
    };
    response = await rawFetch(path, init, session.at);
  }

  if (!response.ok) throw await parseError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function refreshServerSession(refreshToken: string): Promise<import("@matjarak/shared").SessionResponseDto | null> {
  try {
    return await apiFetchPublic<import("@matjarak/shared").SessionResponseDto>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  } catch {
    return null;
  }
}

export function actionError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "تعذّر إكمال العملية. حاول مجدداً";
}

export function fieldErrors(error: unknown): Record<string, string> | undefined {
  if (error instanceof ApiError && error.details) {
    return Object.fromEntries(error.details.map((item) => [item.field, item.message]));
  }
  return undefined;
}