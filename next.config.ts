import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Performance optimizations
  compress: true,

  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ironvolume.com',
      },
    ],
  },

  // Bundle analyzer for optimization
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },

  // SEO redirects for URL structure improvements
  async redirects() {
    return [
      {
        source: '/workouts',
        destination: '/workout-generator',
        permanent: true,
      },
      {
        source: '/hyroxworkouts',
        destination: '/hyrox-workout-generator',
        permanent: true,
      },
    ]
  },

  // Headers for performance and security
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
        ],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
    ]
  },
}

export default nextConfig
