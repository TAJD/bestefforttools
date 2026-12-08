import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const outDir = path.join(root, 'dist')

/**
 * Brotli ceilings for the JS a single page load pulls in, keyed by the page's
 * URL path. The route split only stays split if something fails when a stray
 * top-level import drags a heavy module back into the shared graph, so these
 * are deliberately close to current sizes.
 */
const BUDGETS_KB = {
  '/': 115,
  '/about/': 95,
  '/feedback/': 90,
  '/blog/': 105,
  '/hyrox-pacing-calculator/': 130,
  '/workout-generator/': 150,
  '/blog/20-minute-workout-quick-wod-templates/': 110,
}

/** Modules that must never reach a page other than the blog post itself. */
const FORBIDDEN_IN_SHARED = ['blogContent.generated', 'BLOG_POSTS']

const brotli = (file) => zlib.brotliCompressSync(fs.readFileSync(file)).length

function jsFor(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8')
  const hrefs = new Set()
  for (const m of html.matchAll(/<(?:script[^>]*src|link[^>]*href)="(\/assets\/[^"]+\.js)"/g)) {
    hrefs.add(m[1])
  }
  return [...hrefs]
}

let failed = false

for (const [urlPath, budgetKB] of Object.entries(BUDGETS_KB)) {
  const htmlPath =
    urlPath === '/'
      ? path.join(outDir, 'index.html')
      : path.join(outDir, urlPath.replace(/^\/|\/$/g, ''), 'index.html')
  if (!fs.existsSync(htmlPath)) {
    console.error(`budget: ${urlPath} -> ${path.relative(root, htmlPath)} does not exist`)
    failed = true
    continue
  }
  const files = jsFor(htmlPath)
  const total = files.reduce((sum, href) => sum + brotli(path.join(outDir, href.slice(1))), 0)
  const kb = total / 1024
  const verdict = kb > budgetKB ? 'OVER' : 'ok'
  if (kb > budgetKB) failed = true
  console.log(
    `${verdict.padEnd(4)} ${urlPath.padEnd(46)} ${kb.toFixed(1).padStart(6)}K br / ${budgetKB}K  (${files.length} chunks)`
  )
}

const assetsDir = path.join(outDir, 'assets')
const shared = fs
  .readdirSync(assetsDir)
  .filter((f) => f.startsWith('index-') && f.endsWith('.js'))
  .map((f) => path.join(assetsDir, f))
for (const file of shared) {
  const text = fs.readFileSync(file, 'utf8')
  for (const marker of FORBIDDEN_IN_SHARED) {
    if (text.includes(marker)) {
      console.error(`budget: ${marker} leaked into the shared entry chunk ${path.basename(file)}`)
      failed = true
    }
  }
}

if (failed) {
  console.error('\nBundle budget exceeded. Investigate before raising a ceiling.')
  process.exit(1)
}
console.log('\nAll pages within budget.')
