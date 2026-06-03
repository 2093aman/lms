/** @type {import('next').NextConfig} */

// Security headers (Phase 12.4). Applied to every response.
// The CSP allows the script/style inlining Next.js needs in dev; in production
// the backend developer should swap 'unsafe-inline' for nonces per request and
// tighten connect-src to the real API origin.
const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://picsum.photos https://fastly.picsum.photos https://i.pravatar.cc https://images.unsplash.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  // Sample CDN videos used in the mock player; tighten in prod to the real CDN.
  "media-src 'self' blob: https://commondatastorage.googleapis.com",
  // localhost:3001 is the dev backend; production should use the real origin.
  `connect-src 'self' https://api.aksharacademy.com${isDev ? " http://localhost:3001" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  // Strict-Transport-Security is set by the host (Vercel/CDN) in production.
];

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.pravatar.cc" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
