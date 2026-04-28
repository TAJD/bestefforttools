// One-off script: insert a single markdown image (pointing at the per-post
// dynamic OG card) at the top of each MDX body. Idempotent — skips files that
// already have the marker.
//
// Run once: `node scripts/add-blog-hero-images.mjs`
import fs from 'fs'
import path from 'path'

const blogDir = path.join(process.cwd(), 'content', 'blog')
const files = fs.readdirSync(blogDir).filter((f) => f.endsWith('.mdx'))

// MDX comment syntax (HTML <!-- --> is rejected by @next/mdx).
const MARKER = '{/* hero-image:auto */}'
let updated = 0
let skipped = 0

for (const file of files) {
  const slug = file.replace(/\.mdx$/, '')
  const fullPath = path.join(blogDir, file)
  const original = fs.readFileSync(fullPath, 'utf8')

  if (original.includes(MARKER)) {
    skipped++
    continue
  }

  const fmEnd = original.indexOf('\n---\n', 4)
  if (fmEnd === -1) {
    console.warn(`Skipping ${file}: no closing frontmatter delimiter found`)
    skipped++
    continue
  }

  const frontmatter = original.slice(0, fmEnd + 5)
  const body = original.slice(fmEnd + 5)

  const titleMatch = original.match(/^title:\s*(.*)$/m)
  const title = titleMatch
    ? titleMatch[1].replace(/^['"]|['"]$/g, '').trim()
    : 'Iron Volume blog post'
  const alt = `${title} hero image`

  const heroLine = `\n${MARKER}\n![${alt}](/blog/${slug}/opengraph-image)\n`
  const next = frontmatter + heroLine + body

  fs.writeFileSync(fullPath, next, 'utf8')
  updated++
  console.log(`Updated ${file}`)
}

console.log(`\nDone — ${updated} updated, ${skipped} skipped`)
