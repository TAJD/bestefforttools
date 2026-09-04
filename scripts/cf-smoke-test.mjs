const baseUrl = process.argv[2]?.replace(/\/$/, '')

if (!baseUrl) {
  console.error('usage: pnpm run smoke:cf <base-url>')
  process.exit(1)
}

const BLOG_SLUG = 'complete-guide-to-hyrox-training'
const MIN_OG_BYTES = 1000

let failures = 0

function pass(label) {
  console.log(`✓ ${label}`)
}

function fail(label, detail) {
  failures++
  console.log(`✗ ${label} — ${detail}`)
}

async function get(path, init) {
  const res = await fetch(`${baseUrl}${path}`, init)
  const body = res.headers.get('content-type')?.startsWith('image/') ? null : await res.text()
  return { res, body }
}

async function expectStatus(path, expected, init) {
  const label = `${init?.method ?? 'GET'} ${path} → ${expected}`
  try {
    const { res, body } = await get(path, init)
    if (res.status === expected) pass(label)
    else fail(label, `got ${res.status}`)
    return { res, body }
  } catch (err) {
    fail(label, `request failed: ${err.message}`)
    return { res: null, body: null }
  }
}

const { body: homeHtml } = await expectStatus('/', 200)

if (homeHtml === null) {
  fail('homepage body checks', 'no homepage HTML to inspect')
} else {
  if (homeHtml.includes('rel="manifest"')) pass('homepage contains rel="manifest" (IV-267)')
  else fail('homepage contains rel="manifest" (IV-267)', 'not found in rendered HTML')

  if (!homeHtml.includes('__name(')) pass('homepage HTML free of "__name(" (IV-266)')
  else fail('homepage HTML free of "__name(" (IV-266)', 'found literal "__name(" in rendered HTML')
}

for (const path of [
  '/workout-generator',
  `/blog/${BLOG_SLUG}`,
  '/robots.txt',
  '/manifest.webmanifest',
]) {
  await expectStatus(path, 200)
}

const ogPath = `/blog/${BLOG_SLUG}/opengraph-image`
try {
  const res = await fetch(`${baseUrl}${ogPath}`)
  const contentType = res.headers.get('content-type') ?? ''
  const contentLength = Number(res.headers.get('content-length'))

  if (res.status === 200) pass(`GET ${ogPath} → 200`)
  else fail(`GET ${ogPath} → 200`, `got ${res.status}`)

  if (contentType.startsWith('image/png')) pass(`${ogPath} content-type is image/png`)
  else fail(`${ogPath} content-type is image/png`, `got "${contentType || '(none)'}"`)

  if (Number.isFinite(contentLength) && contentLength > MIN_OG_BYTES)
    pass(`${ogPath} content-length ${contentLength} > ${MIN_OG_BYTES}`)
  else
    fail(
      `${ogPath} content-length > ${MIN_OG_BYTES}`,
      `got "${res.headers.get('content-length') ?? '(none)'}"`
    )
} catch (err) {
  fail(`GET ${ogPath}`, `request failed: ${err.message}`)
}

const apiPath = '/api/workouts'
try {
  const res = await fetch(`${baseUrl}${apiPath}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  })
  const cacheControl = res.headers.get('cache-control')
  if (cacheControl === 'no-store')
    pass(`POST ${apiPath} → Cache-Control: no-store (status ${res.status})`)
  else
    fail(
      `POST ${apiPath} → Cache-Control: no-store`,
      `got "${cacheControl ?? '(none)'}" (status ${res.status})`
    )
} catch (err) {
  fail(`POST ${apiPath}`, `request failed: ${err.message}`)
}

console.log('')
if (failures > 0) {
  console.log(`FAIL — ${failures} check(s) failed against ${baseUrl}`)
  process.exit(1)
}
console.log(`PASS — all checks passed against ${baseUrl}`)
