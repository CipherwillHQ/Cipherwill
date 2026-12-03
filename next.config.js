/**
 * Configures Next.js build, routes, and public response headers.
 * Owns CDN caching rules for public routes and static assets.
 * Does not edit or publish blog content.
 */

const { version } = require("./package.json");
const path = require('path')
const upgradeHeaders = require("./common/billing/upgradeHeaders");

const siteCacheHeaders = [
  {
    key: "Cache-Control",
    value: "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800",
  },
  {
    key: "CDN-Cache-Control",
    value: "public, s-maxage=86400, stale-while-revalidate=604800",
  },
  {
    key: "Vercel-CDN-Cache-Control",
    value: "public, s-maxage=86400, stale-while-revalidate=604800",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: path.join(__dirname, "."),
  },
  async headers() {
    return [
      {
        source: "/",
        headers: siteCacheHeaders,
      },
      {
        source: "/:path((?!app(?:/|$)|executor(?:/|$)|_next(?:/|$)|upgrade(?:/|$)|feed\\.xml(?:/|$)|i/live-status(?:/|$)).+)",
        headers: siteCacheHeaders,
      },
      {
        source: "/image/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/media-logos/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "geolocation=()", // Or relevant to your app
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      upgradeHeaders,
    ];
  },
  env: {
    NEXT_PUBLIC_APP_VERSION: `v${version}`,
  },
  webpack: (config, { isServer }) => {
    config.module = {
      ...config.module,
      exprContextCritical: false,
    };
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "blogs.cipherwill.com",
      },
      {
        protocol: "https",
        hostname: "media.cipherwill.com",
      },
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
      }
    ],
  },
  async rewrites() {
    return [
      // Using custom endpoint for PostHog
      // do not need this

      // {
      //   source: "/ingest/static/:path*",
      //   destination: "https://us-assets.i.posthog.com/static/:path*",
      // },
      // {
      //   source: "/ingest/:path*",
      //   destination: "https://us.i.posthog.com/:path*",
      // },
    ];
  },
  // This is required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
};

module.exports = nextConfig;
