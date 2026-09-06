import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('dist')
const headersPath = path.join(distDir, '_headers')

const rules = [
  '/*\n  X-DNS-Prefetch-Control: on\n  X-Frame-Options: SAMEORIGIN\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()\n',
  '/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n',
  '/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n',
  '/b7e4f2a1c8d39052e6f1a0b3d7c49812.txt\n  Content-Type: text/plain; charset=utf-8\n',
  '/favicon.ico\n  Cache-Control: public, max-age=86400\n',
  '/favicon.svg\n  Cache-Control: public, max-age=86400\n',
  '/favicon-96x96.png\n  Cache-Control: public, max-age=86400\n',
  '/apple-touch-icon.png\n  Cache-Control: public, max-age=86400\n',
  '/web-app-manifest-192x192.png\n  Cache-Control: public, max-age=86400\n',
  '/web-app-manifest-512x512.png\n  Cache-Control: public, max-age=86400\n',
]

const existing = existsSync(headersPath) ? readFileSync(headersPath, 'utf8') + '\n' : ''
writeFileSync(headersPath, existing + rules.join('\n') + '\n')

console.log(`cf-prepare-vite-production-headers: added ${rules.length} header rule(s) to _headers`)
