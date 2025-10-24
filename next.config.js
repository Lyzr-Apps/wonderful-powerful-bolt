/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React strict mode for better error handling
  reactStrictMode: true,

  // Configure hostname for Docker
  // Next.js 13+ automatically binds to 0.0.0.0 when using -H flag

  // Optimize production builds
  swcMinify: true,

  // Enable experimental features if needed
  experimental: {
    // Add experimental features here if needed
  },

  // Configure headers for security
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          }
        ],
      },
    ]
  },
}

module.exports = nextConfig
