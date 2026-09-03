import type { NextConfig } from 'next'
import nextMDX from '@next/mdx'

const withMDX = nextMDX({
  extension: /\.mdx?$/,
  options: {
    // Turbopack requires loader options to be JSON-serializable, so plugins
    // are referenced by package name rather than imported. remark-frontmatter
    // strips YAML so it doesn't render as text — gray-matter still parses it
    // separately in lib/blog.ts.
    remarkPlugins: [['remark-gfm'], ['remark-frontmatter']],
    rehypePlugins: [['rehype-slug'], ['rehype-autolink-headings']],
  },
})

const nextConfig: NextConfig = {
  // Performance optimizations
  compress: true,

  // Image optimization
  images: {
    unoptimized: true,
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
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'ironvolume.com' }],
        destination: 'https://www.ironvolume.com/:path*',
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

export default withMDX(nextConfig)
