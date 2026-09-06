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
    build: { outDir: 'dist', ssrManifest: false },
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
  if (!tags.length) return stripped
  return stripped.replace(
    /(<meta name="viewport"[^>]*>\n)/,
    (m) => m + tags.map((t) => `    ${t}\n`).join('')
  )
}

async function prerender() {
  const template = inlineStylesheets(fs.readFileSync(path.join(outDir, 'index.html'), 'utf8'))
  const { render, getAllRoutes, renderNotFound } = await import(
    pathToFileURL(path.join(ssrOutDir, 'entry-server.js')).href
  )
  const routes = getAllRoutes()

  for (const route of routes) {
    const appHtml = await render(route.path)
    const html = template
      .replace('%%APP_HEAD%%', () => route.head)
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
  const notFoundPage = template
    .replace('%%APP_HEAD%%', () => notFoundHead)
    .replace('%%APP_HTML%%', () => notFoundHtml)
  const notFoundPath = path.join(outDir, '404.html')
  fs.writeFileSync(notFoundPath, notFoundPage)
  console.log(`prerendered 404 -> ${path.relative(root, notFoundPath)}`)
}

await buildClient()
await buildServer()
try {
  await prerender()
} finally {
  fs.rmSync(ssrOutDir, { recursive: true, force: true })
}
