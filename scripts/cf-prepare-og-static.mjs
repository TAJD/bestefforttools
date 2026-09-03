import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'

const nextServerAppDir = path.resolve('.next/server/app')
const assetsDir = path.resolve('.open-next/assets')

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

const isOgBody = (p) => /(opengraph-image|twitter-image)\.body$/.test(p)
const isOgRouteDir = (p) => /[\\/](opengraph-image|twitter-image)$/.test(p)

const allFiles = walk(nextServerAppDir)
const bodyFiles = allFiles.filter(isOgBody)

if (bodyFiles.length === 0) {
  throw new Error(
    'cf-prepare-og-static: no prerendered opengraph-image/twitter-image .body files found — did the OG routes stop being static?'
  )
}

const headerRules = []
for (const bodyPath of bodyFiles) {
  const relNoExt = path.relative(nextServerAppDir, bodyPath).replace(/\.body$/, '')
  const routePath = '/' + relNoExt.split(path.sep).join('/')
  const metaPath = bodyPath.replace(/\.body$/, '.meta')
  const meta = JSON.parse(readFileSync(metaPath, 'utf8'))
  const contentType = meta.headers?.['content-type'] ?? 'image/png'

  const destPath = path.join(assetsDir, relNoExt)
  mkdirSync(path.dirname(destPath), { recursive: true })
  writeFileSync(destPath, readFileSync(bodyPath))
  headerRules.push(
    `${routePath}\n  Content-Type: ${contentType}\n  Cache-Control: public, max-age=3600, must-revalidate\n`
  )
}

const headersPath = path.join(assetsDir, '_headers')
const existingHeaders = existsSync(headersPath) ? readFileSync(headersPath, 'utf8') + '\n' : ''
writeFileSync(headersPath, existingHeaders + headerRules.join('\n') + '\n')

const ogRouteDirs = new Set(
  allFiles
    .filter((f) => path.basename(f) === 'route.js')
    .map((f) => path.dirname(f))
    .filter(isOgRouteDir)
)

for (const dir of ogRouteDirs) {
  rmSync(dir, { recursive: true, force: true })
}

const standaloneAppDir = path.resolve('.next/standalone/.next/server/app')
let standaloneRemoved = 0
if (existsSync(standaloneAppDir)) {
  for (const f of walk(standaloneAppDir)) {
    if (path.basename(f) === 'route.js' && isOgRouteDir(path.dirname(f))) {
      rmSync(path.dirname(f), { recursive: true, force: true })
      standaloneRemoved++
    }
  }
}

const nextServerDir = path.resolve('.next/server')
let nftFilesEdited = 0
for (const f of walk(nextServerDir)) {
  if (!f.endsWith('.nft.json')) continue
  const trace = JSON.parse(readFileSync(f, 'utf8'))
  const filtered = trace.files.filter((p) => !p.endsWith('@vercel/og/index.node.js'))
  if (filtered.length !== trace.files.length) {
    writeFileSync(f, JSON.stringify({ ...trace, files: filtered }))
    nftFilesEdited++
  }
}

console.log(
  `cf-prepare-og-static: copied ${bodyFiles.length} static OG images into .open-next/assets, removed ${ogRouteDirs.size} OG route handler(s) (+${standaloneRemoved} in .next/standalone), stripped @vercel/og trace refs from ${nftFilesEdited} .nft.json file(s)`
)
