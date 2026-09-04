import type { MetadataRoute } from 'next'
import config from '@/config'

export const dynamic = 'force-static'

function manifest(): MetadataRoute.Manifest {
  return {
    name: config.appTitle,
    short_name: 'Iron Volume',
    description: config.appDescription,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f5f1e8',
    theme_color: '#0a0a0a',
    categories: ['health', 'fitness', 'sports'],
    icons: [
      {
        src: '/web-app-manifest-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/web-app-manifest-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
    shortcuts: [
      {
        name: 'Workout Generator',
        url: '/workout-generator',
        description: 'Generate a custom WOD',
      },
      {
        name: 'HYROX Generator',
        url: '/hyrox-workout-generator',
        description: 'Generate a HYROX-style training session',
      },
      {
        name: 'HYROX WOD of the Day',
        url: '/hyrox-wod',
        description: "Today's shared HYROX WOD",
      },
      {
        name: 'Core Activation',
        url: '/core-activation',
        description: 'Daily core routine',
      },
    ],
  }
}

export function GET() {
  return new Response(JSON.stringify(manifest()), {
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
    },
  })
}
