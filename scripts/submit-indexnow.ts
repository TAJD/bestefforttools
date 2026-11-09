#!/usr/bin/env npx tsx
/**
 * Submit site URLs to IndexNow.
 *
 * Usage:
 *   pnpm indexnow                              # submit every static + blog URL
 *   pnpm indexnow <url> [url...]                # submit only the given URLs
 *
 * Run this after every production deploy so search engines are notified.
 * The key file at https://www.ironvolume.com/<key>.txt must be live before
 * IndexNow can verify ownership — deploy first, submit second.
 */

import { getAllPostsMetadata } from '../lib/blog'
import { submitUrls } from '../lib/indexnow'

const BASE = 'https://www.ironvolume.com'

const explicitUrls = process.argv.slice(2)

const staticPaths = [
  '/',
  '/workout-generator',
  '/hyrox-workout-generator',
  '/hyrox-pacing-calculator',
  '/athx-benchmark-calculator',
  '/about',
  '/updates',
  '/open-source',
  '/deckofcards',
  '/core-activation',
  '/blog',
]

const blogPaths = getAllPostsMetadata().map((post) => `/blog/${post.slug}`)

const urls =
  explicitUrls.length > 0 ? explicitUrls : [...staticPaths, ...blogPaths].map((p) => `${BASE}${p}`)

console.log(`Submitting ${urls.length} URLs to IndexNow…`)
urls.forEach((u) => console.log(` • ${u}`))

const status = await submitUrls(urls)

if (status >= 200 && status < 300) {
  console.log(`\n✓ IndexNow accepted (HTTP ${status})`)
} else {
  console.error(`\n✗ IndexNow returned HTTP ${status}`)
  process.exit(1)
}
