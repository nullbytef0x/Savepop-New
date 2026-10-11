import type { NextConfig } from "next";

/**
 * Content-Security-Policy.
 * Build-proof by design (spec §2.7): no inline-script hashes that can drift.
 * - 'unsafe-inline' scripts are required by the framework bootstrap + the tiny
 *   pre-paint theme script; everything else is same-origin.
 * - 'wasm-unsafe-eval' + blob: workers are required by the on-device remux
 *   tool (ffmpeg.wasm, served from /vendor/ffmpeg on this origin).
 * - img-src allows https: for playlist thumbnails (i.ytimg.com etc.).
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  "connect-src 'self' blob:",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

const immutable = [
  {
    key: "Cache-Control",
    value: "public, max-age=31536000, immutable",
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Long-lived static assets (fonts, icons, mascot, wasm vendor files).
      { source: "/fonts/:path*", headers: immutable },
      { source: "/icons/:path*", headers: immutable },
      { source: "/mascot/:path*", headers: immutable },
      { source: "/vendor/:path*", headers: immutable },
    ];
  },
};

export default nextConfig;
