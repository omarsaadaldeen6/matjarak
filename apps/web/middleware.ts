import { NextResponse, type NextRequest } from "next/server";
import { decodeJwt } from "jose";
import { decryptSession, encryptSession } from "./lib/session-crypto";
import { SESSION_COOKIE, sessionCookieOptions } from "./lib/session-config";

const AUTH_ENTRY_PATHS = ["/login", "/register", "/forgot-password"];
const PROTECTED_PREFIXES = ["/dashboard", "/onboarding", "/admin", "/invitations"];

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function isAuthPage(pathname: string): boolean {
  return AUTH_ENTRY_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function accessExpiresSoon(token: string): boolean {
  try {
    const payload = decodeJwt(token);
    if (!payload.exp) return true;
    return payload.exp * 1000 - Date.now() < 5 * 60 * 1000;
  } catch {
    return true;
  }
}

function contentSecurityPolicy(pathname: string, nonce: string): string {
  const production = process.env.NODE_ENV === "production";
  const strictScripts = isProtected(pathname);
  const scriptSources = strictScripts
    ? `'self' 'nonce-${nonce}' 'strict-dynamic'`
    : "'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    `script-src ${scriptSources}${production ? "" : " 'unsafe-eval'"}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'" + (production ? "" : " ws:"),
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(production ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

function secureResponse(response: NextResponse, csp: string): NextResponse {
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

function secureNext(request: NextRequest, nonce: string, csp: string): NextResponse {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  return secureResponse(NextResponse.next({ request: { headers: requestHeaders } }), csp);
}

async function refresh(refreshToken: string, request: NextRequest): Promise<Response | null> {
  const base = (process.env.API_INTERNAL_URL ?? "http://127.0.0.1:4000").replace(/\/$/, "");
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const userAgent = request.headers.get("user-agent");
  try {
    const response = await fetch(`${base}/api/v1/auth/refresh`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(forwardedFor ? { "x-forwarded-for": forwardedFor } : {}),
        ...(userAgent ? { "user-agent": userAgent } : {}),
      },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
    if (!response.ok) return null;
    return response;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const nonce = crypto.randomUUID().replaceAll("-", "");
  const csp = contentSecurityPolicy(pathname, nonce);
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await decryptSession(token) : null;

  if (!session) {
    if (isProtected(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      url.searchParams.set("next", pathname + search);
      return secureResponse(NextResponse.redirect(url), csp);
    }
    return secureNext(request, nonce, csp);
  }

  const isServerAction = request.method === "POST" && request.headers.has("next-action");

  if (accessExpiresSoon(session.at) && !isServerAction) {
    const refreshed = await refresh(session.rt, request);
    if (refreshed) {
      const data = (await refreshed.json()) as {
        accessToken: string;
        refreshToken: string;
        user: { id: string; email: string; fullName: string; platformRole: "USER" | "SUPER_ADMIN"; emailVerifiedAt: string | null };
      };
      const nextToken = await encryptSession({
        at: data.accessToken,
        rt: data.refreshToken,
        uid: data.user.id,
        email: data.user.email,
        name: data.user.fullName,
        role: data.user.platformRole,
        verified: data.user.emailVerifiedAt !== null,
      });
      const url = request.nextUrl.clone();
      const response = secureResponse(NextResponse.redirect(url), csp);
      response.cookies.set(SESSION_COOKIE, nextToken, sessionCookieOptions());
      return response;
    }
    const response = isProtected(pathname)
      ? secureResponse(NextResponse.redirect(new URL("/login?expired=1", request.url)), csp)
      : secureNext(request, nonce, csp);
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  if (isAuthPage(pathname)) {
    return secureResponse(NextResponse.redirect(new URL("/dashboard", request.url)), csp);
  }

  return secureNext(request, nonce, csp);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|fonts/|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};