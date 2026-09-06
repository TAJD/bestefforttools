import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const outDir = path.join(root, 'dist')
const ssrOutDir = path.join(root, '.vite-ssr')

async function buildClient() {
  await build({
    root,
    build: { outDir: 'dist', ssrManifest: false, manifest: true },
  })
}

async function buildServer() {
  await build({
    root,
    build: {
      outDir: '.vite-ssr',
      ssr: 'viteapp/entry-server.tsx',
      target: 'node18',
    },
  })
}

function inlineStylesheets(html) {
  const tags = []
  const stripped = html.replace(/[ \t]*<link rel="stylesheet"[^>]*>\n?/g, (m) => {
    const href = m.match(/href="([^"]+)"/)[1]
    const css = fs.readFileSync(path.join(outDir, href.replace(/^\//, '')), 'utf8')
    tags.push(`<style>${css}</style>`)
    return ''
  })
  if (!tags.length) throw new Error('prerender: no stylesheet link found to inline')
  const inlined = stripped.replace(
    /(<meta name="viewport"[^>]*>\n)/,
    (m) => m + tags.map((t) => `    ${t}\n`).join('')
  )
  if (inlined === stripped) {
    throw new Error(
      'prerender: stripped the stylesheet but found no viewport meta to inline it after'
    )
  }
  return inlined
}

/**
 * Chunk URLs a route needs beyond the entry's own static graph, so the browser
 * can fetch them in parallel with the entry rather than discovering them only
 * once the entry has run. These go after the inline <style>: putting preloads
 * ahead of the styles is what regressed first paint in IV-320.
 */
function routePreloads(manifest, pageSources, alreadyInTemplate) {
  const closure = (key, seen = new Set()) => {
    if (seen.has(key)) return seen
    seen.add(key)
    for (const dep of manifest[key]?.imports ?? []) closure(dep, seen)
    return seen
  }

  const byKey = {}
  for (const [routeKey, src] of Object.entries(pageSources)) {
    if (!manifest[src]) throw new Error(`prerender: ${src} is not in the Vite manifest`)
    byKey[routeKey] = [...closure(src)]
      .map((k) => manifest[k]?.file)
      .filter((f) => f && !alreadyInTemplate.has(`/${f}`))
  }
  return byKey
}

async function prerender() {
  const manifest = JSON.parse(fs.readFileSync(path.join(outDir, '.vite', 'manifest.json'), 'utf8'))
  const { render, getAllRoutes, renderNotFound, pageSources } = await import(
    pathToFileURL(path.join(ssrOutDir, 'entry-server.js')).href
  )
  const template = inlineStylesheets(fs.readFileSync(path.join(outDir, 'index.html'), 'utf8'))
  const alreadyInTemplate = new Set(
    [...template.matchAll(/<link rel="modulepreload"[^>]*href="([^"]+)"/g)].map((m) => m[1])
  )
  const preloadsByKey = routePreloads(manifest, pageSources, alreadyInTemplate)
  const routes = getAllRoutes()

  for (const route of routes) {
    const appHtml = await render(route.path)
    const preloads = (preloadsByKey[route.key] ?? [])
      .map((f) => `    <link rel="modulepreload" crossorigin href="/${f}">\n`)
      .join('')
    const html = template
      .replace('%%APP_HEAD%%', () => preloads + route.head)
      .replace('%%APP_HTML%%', () => appHtml)
    const outPath =
      route.path === '/'
        ? path.join(outDir, 'index.html')
        : path.join(outDir, route.path.slice(1), 'index.html')
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, html)
    console.log(`prerendered ${route.path} -> ${path.relative(root, outPath)}`)
  }

  const { html: notFoundHtml, head: notFoundHead } = renderNotFound()
  const notFoundTemplate = template.replace('<div id="root">', '<div id="root" data-not-found>')
  if (notFoundTemplate === template) {
    throw new Error('prerender: could not mark the 404 shell — #root div not found in template')
  }
  const notFoundPage = notFoundTemplate
    .replace('%%APP_HEAD%%', () => notFoundHead)
    .replace('%%APP_HTML%%', () => notFoundHtml)
  const notFoundPath = path.join(outDir, '404.html')
  fs.writeFileSync(notFoundPath, notFoundPage)
  console.log(`prerendered 404 -> ${path.relative(root, notFoundPath)}`)

  fs.rmSync(path.join(outDir, '.vite'), { recursive: true, force: true })
}

await buildClient()
await buildServer()
try {
  await prerender()
} finally {
  fs.rmSync(ssrOutDir, { recursive: true, force: true })
}
