import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const validCategoryPaths = new Set(["gadgets", "watches", "clocks", "sunglasses", "opticals"]);

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const shopMatch = pathname.match(/^\/shop\/([^/]+)$/);
  if (shopMatch && !validCategoryPaths.has(shopMatch[1])) {
    return withSecurityHeaders(new NextResponse("Not found", { status: 404 }));
  }

  const hasSupabaseSessionCookie = request.cookies.getAll().some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("auth-token"));

  if (pathname.startsWith("/admin") && !hasSupabaseSessionCookie) {
    return withSecurityHeaders(NextResponse.redirect(new URL("/auth/login", request.url)));
  }

  const response = await updateSession(request);
  return withSecurityHeaders(response);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};

function withSecurityHeaders(response: NextResponse) {
  const connectSources = getConnectSources();
  const imageSources = ["'self'", "data:", "blob:", ...getSupabaseOrigins(process.env.NEXT_PUBLIC_SUPABASE_URL)].join(" ");
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imageSources}`,
    `connect-src ${connectSources}`,
    "font-src 'self' data:",
    "form-action 'self'"
  ].join("; ");

  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  return response;
}

function getConnectSources() {
  const sources = [
    "'self'",
    toOrigin(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    ...getSupabaseOrigins(process.env.NEXT_PUBLIC_SUPABASE_URL),
    "https://*.supabase.co"
  ].filter(Boolean);

  return Array.from(new Set(sources)).join(" ");
}

function getSupabaseOrigins(value: string | undefined) {
  const origin = toOrigin(value);
  if (!origin) return [];

  try {
    const url = new URL(origin);
    const origins = [origin];
    if (url.hostname.toLowerCase().endsWith(".supabase.co")) {
      origins.push(`https://${url.hostname.toLowerCase()}`);
    }
    return Array.from(new Set(origins));
  } catch {
    return [];
  }
}

function toOrigin(value: string | undefined) {
  if (!value) return undefined;

  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}
