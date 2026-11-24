import type { NextFunction, Request, Response } from "express";

// ---------------------------------------------------------------------------
// Transport + content security headers.
//
// - HSTS + HTTPS redirect are production-only: local dev runs on plain HTTP
//   and must not get poisoned with a cached HSTS policy.
// - CSP is production-only too: Vite dev middleware serves HMR clients with
//   inline/eval scripts that a strict policy would break.
// - frame-ancestors 'self': the OAuth flow is a full-page redirect, so nothing
//   legitimate embeds this app cross-origin.
// ---------------------------------------------------------------------------

function configuredSupabaseOrigin(supabaseUrl?: string): string | null {
  if (!supabaseUrl?.trim()) return null;
  try {
    const configured = new URL(supabaseUrl.trim());
    if (configured.protocol !== "https:" || configured.username || configured.password) return null;
    return configured.origin;
  } catch {
    return null;
  }
}

export function productionContentSecurityPolicy(supabaseUrl = process.env.SUPABASE_URL): string {
  const supabaseOrigin = configuredSupabaseOrigin(supabaseUrl);
  const connectSources = ["'self'", ...(supabaseOrigin ? [supabaseOrigin] : [])].join(" ");
  return [
    "default-src 'self'",
    // React/Framer set inline styles at runtime; fonts come from Google Fonts.
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https:",
    // Product photos: self-hosted, Supabase public URLs and legacy hotlinks.
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    `connect-src ${connectSources}`,
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

function requestProto(req: Request): string {
  // Express resolves this through the app's explicit one-hop trusted proxy
  // configuration; raw X-Forwarded-Proto must never be trusted here directly.
  return req.protocol;
}

export function canonicalOrigin(): string {
  try {
    const configured = new URL(process.env.PUBLIC_APP_URL?.trim() || "https://ukizbd.com");
    if (configured.protocol === "https:" && !configured.username && !configured.password) return configured.origin;
  } catch {
    // Fall back to the storefront's known canonical origin below.
  }
  return "https://ukizbd.com";
}

function isLocalHost(host: string | undefined): boolean {
  const hostname = (host ?? "").split(":")[0].replace(/^\[|\]$/g, "").toLowerCase();
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

/** Redirect production HTTP traffic to the configured canonical HTTPS origin. */
export function httpsRedirect() {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!isProduction()) {
      next();
      return;
    }
    // Running the production build locally (npm start on localhost) must stay
    // reachable instead of bouncing to the public domain.
    if (isLocalHost(req.headers.host)) {
      next();
      return;
    }
    if (requestProto(req) !== "https") {
      res.redirect(301, `${canonicalOrigin()}${req.originalUrl}`);
      return;
    }
    next();
  };
}

export function securityHeaders() {
  return (_req: Request, res: Response, next: NextFunction): void => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-XSS-Protection", "0");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=()"
    );
    // OAuth is a full-page redirect, no popup/opener handshake to preserve.
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    if (isProduction()) {
      res.setHeader(
        "Strict-Transport-Security",
        "max-age=63072000; includeSubDomains; preload"
      );
      res.setHeader("Content-Security-Policy", productionContentSecurityPolicy());
    }
    next();
  };
}
