/** @type {import("next").NextConfig} */
const config = {
  // Never ship readable source to visitors.
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  // The compressed Chromium binary must travel with the capture function.
  outputFileTracingIncludes: { "/api/ads": ["./data/ads.json", "./public/ads/**"], "/api/admin/ads": ["./data/ads.json"], "/api/screenshot": ["./node_modules/@sparticuz/chromium/bin/**"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Other domains cannot embed (mirror) this site in a frame. "self" keeps the demo page working.
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
        ],
      },
      // Social networks need to load the share image from their own pages.
      { source: "/og.jpg", headers: [{ key: "Cross-Origin-Resource-Policy", value: "cross-origin" }] },
    ];
  },
};
export default config;
