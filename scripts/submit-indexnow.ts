#!/usr/bin/env npx tsx
// cofferdam-ignore-file: Warning.NoConsoleLog: CLI tool — console.* is the intended user-facing output
/**
 * Submit all site URLs to IndexNow.
 *
 * Usage:
 *   pnpm indexnow
 *
 * Run this after every production deploy so search engines are notified.
 * The key file at https://www.ironvolume.com/<key>.txt must be live before
 * IndexNow can verify ownership — deploy first, submit second.
 */

import { getAllPostsMetadata } from '../lib/blog'
import { submitUrls } from '../lib/indexnow'

const BASE = 'https://www.ironvolume.com'

const staticPaths = [
  '/',
  '/workout-generator',
  '/hyrox-workout-generator',
  '/hyrox-pacing-calculator',
  '/athx-benchmark-calculator',
  '/about',
  '/deckofcards',
  '/core-activation',
  '/blog',
]

const blogPaths = getAllPostsMetadata().map((post) => `/blog/${post.slug}`)

const urls = [...staticPaths, ...blogPaths].map((p) => `${BASE}${p}`)

console.log(`Submitting ${urls.length} URLs to IndexNow…`)
urls.forEach((u) => console.log(` • ${u}`))

const status = await submitUrls(urls)

if (status >= 200 && status < 300) {
  console.log(`\n✓ IndexNow accepted (HTTP ${status})`)
} else {
  console.error(`\n✗ IndexNow returned HTTP ${status}`)
  process.exit(1)
}
