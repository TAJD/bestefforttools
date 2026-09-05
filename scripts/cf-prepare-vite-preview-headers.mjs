import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('dist')
const headersPath = path.join(distDir, '_headers')
const rule = '/*\n  X-Robots-Tag: noindex\n'

const existing = existsSync(headersPath) ? readFileSync(headersPath, 'utf8') + '\n' : ''
writeFileSync(headersPath, existing + rule)

console.log('cf-prepare-vite-preview-headers: added X-Robots-Tag: noindex to _headers')
