const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

/**
 * Medusa Cloud-related environment variables
 */
const S3_HOSTNAME = process.env.MEDUSA_CLOUD_S3_HOSTNAME
const S3_PATHNAME = process.env.MEDUSA_CLOUD_S3_PATHNAME

/**
 * Image host(s) for product photos (Supabase Storage, R2, backend, ...).
 * Comma-separated hostnames in NEXT_PUBLIC_IMAGE_HOSTNAMES, e.g. "abc.supabase.co".
 */
const EXTRA_IMAGE_HOSTS = (process.env.NEXT_PUBLIC_IMAGE_HOSTNAMES || "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean)

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  // There is no shopping cart or online checkout: orders are placed as custom-order enquiries.
  async redirects() {
    return [
      { source: "/:countryCode/cart", destination: "/:countryCode/store", permanent: false },
      { source: "/:countryCode/checkout", destination: "/:countryCode/store", permanent: false },
      { source: "/:countryCode/account/addresses", destination: "/:countryCode/account", permanent: false },
    ]
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
      },
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
      },
      ...EXTRA_IMAGE_HOSTS.map((hostname) => ({
        protocol: "https",
        hostname,
      })),
      ...(S3_HOSTNAME && S3_PATHNAME
        ? [
            {
              protocol: "https",
              hostname: S3_HOSTNAME,
              pathname: S3_PATHNAME,
            },
          ]
        : []),
    ],
  },
}

module.exports = nextConfig
