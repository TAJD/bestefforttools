import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const assetsDir = path.resolve('.open-next/assets')
mkdirSync(assetsDir, { recursive: true })

const rules = [
  '/*\n  X-DNS-Prefetch-Control: on\n  X-Frame-Options: SAMEORIGIN\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()\n',
  '/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n',
  '/b7e4f2a1c8d39052e6f1a0b3d7c49812.txt\n  Content-Type: text/plain; charset=utf-8\n',
  '/favicon.ico\n  Cache-Control: public, max-age=86400\n',
  '/favicon.svg\n  Cache-Control: public, max-age=86400\n',
  '/favicon-96x96.png\n  Cache-Control: public, max-age=86400\n',
  '/apple-touch-icon.png\n  Cache-Control: public, max-age=86400\n',
  '/web-app-manifest-192x192.png\n  Cache-Control: public, max-age=86400\n',
  '/web-app-manifest-512x512.png\n  Cache-Control: public, max-age=86400\n',
]

const headersPath = path.join(assetsDir, '_headers')
const existing = existsSync(headersPath) ? readFileSync(headersPath, 'utf8') + '\n' : ''
writeFileSync(headersPath, existing + rules.join('\n') + '\n')

console.log(`cf-prepare-cache-headers: added ${rules.length} cache-control rule(s) to _headers`)
