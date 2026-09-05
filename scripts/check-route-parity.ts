import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

function extractRoutePatterns(routesFile: string): string[] {
  const source = readFileSync(routesFile, 'utf8')
  const re = /pattern:\s*'([^']+)'/g
  const patterns: string[] = []
  let m: RegExpExecArray | null
  while ((m = re.exec(source))) patterns.push(m[1])
  return patterns
}

interface RouteEntry {
  route: string
  nextPath: string
  vitePath: string
}

const ROUTES: RouteEntry[] = [
  { route: '/', nextPath: 'index.html', vitePath: 'index.html' },
  { route: '/about', nextPath: 'about.html', vitePath: 'about/index.html' },
  {
    route: '/athx-benchmark-calculator',
    nextPath: 'athx-benchmark-calculator.html',
    vitePath: 'athx-benchmark-calculator/index.html',
  },
  { route: '/blog', nextPath: 'blog.html', vitePath: 'blog/index.html' },
  {
    route: '/blog/[slug] (complete-guide-to-hyrox-training)',
    nextPath: 'blog/complete-guide-to-hyrox-training.html',
    vitePath: 'blog/complete-guide-to-hyrox-training/index.html',
  },
  {
    route: '/blog/category/[category] (hyrox)',
    nextPath: 'blog/category/hyrox.html',
    vitePath: 'blog/category/hyrox/index.html',
  },
  {
    route: '/blog/tag/[tag] (hyrox)',
    nextPath: 'blog/tag/hyrox.html',
    vitePath: 'blog/tag/hyrox/index.html',
  },
  {
    route: '/core-activation',
    nextPath: 'core-activation.html',
    vitePath: 'core-activation/index.html',
  },
  { route: '/deckofcards', nextPath: 'deckofcards.html', vitePath: 'deckofcards/index.html' },
  { route: '/feedback', nextPath: 'feedback.html', vitePath: 'feedback/index.html' },
  { route: '/goals', nextPath: 'goals.html', vitePath: 'goals/index.html' },
  { route: '/history', nextPath: 'history.html', vitePath: 'history/index.html' },
  {
    route: '/hyrox-pacing-calculator',
    nextPath: 'hyrox-pacing-calculator.html',
    vitePath: 'hyrox-pacing-calculator/index.html',
  },
  { route: '/hyrox-wod', nextPath: 'hyrox-wod.html', vitePath: 'hyrox-wod/index.html' },
  {
    route: '/hyrox-wod/[date] (2026-09-05)',
    nextPath: 'hyrox-wod/2026-09-05.html',
    vitePath: 'hyrox-wod/2026-09-05/index.html',
  },
  {
    route: '/hyrox-workout-generator',
    nextPath: 'hyrox-workout-generator.html',
    vitePath: 'hyrox-workout-generator/index.html',
  },
  {
    route: '/kettlebell-complex-generator',
    nextPath: 'kettlebell-complex-generator.html',
    vitePath: 'kettlebell-complex-generator/index.html',
  },
  { route: '/profile', nextPath: 'profile.html', vitePath: 'profile/index.html' },
  {
    route: '/settings/reset',
    nextPath: 'settings/reset.html',
    vitePath: 'settings/reset/index.html',
  },
  {
    route: '/workout-generator',
    nextPath: 'workout-generator.html',
    vitePath: 'workout-generator/index.html',
  },
]

const NEXT_ROOT = join('.next', 'server', 'app')
const VITE_ROOT = 'dist'

const CONTENT_LENGTH_TOLERANCE = 0.5

function decodeEntities(s: string) {
  return s
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function stripScripts(html: string) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ' ')
}

function visibleTextLength(html: string) {
  return stripScripts(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim().length
}

function jsonLdTypes(html: string): string[] {
  const types: string[] = []
  const re = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    try {
      const parsed = JSON.parse(m[1])
      const type = parsed['@type']
      if (typeof type === 'string') types.push(type)
      else if (Array.isArray(type)) types.push(...type)
    } catch {
      types.push('(unparseable)')
    }
  }
  return types.sort()
}

function hasBreadcrumbNav(html: string): boolean {
  return /aria-label="Breadcrumb"/.test(html)
}

function extractTitle(html: string): string | null {
  const raw = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim()
  return raw != null ? decodeEntities(raw) : null
}

function extractMeta(html: string, name: string): string | null {
  const re = new RegExp(`<meta[^>]*name="${name}"[^>]*content="([^"]*)"`, 'i')
  const raw = html.match(re)?.[1]
  return raw != null ? decodeEntities(raw) : null
}

function extractCanonical(html: string): string | null {
  const raw = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/)?.[1]
  return raw != null ? decodeEntities(raw).replace(/\/$/, '') : null
}

function headingOutline(html: string): string[] {
  const re = /<(h[12])[^>]*>([\s\S]*?)<\/\1>/g
  const out: string[] = []
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    const text = decodeEntities(
      m[2]
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    )
    out.push(`${m[1]}:${text}`)
  }
  return out
}

function pathFromVitePath(vitePath: string): string {
  const trimmed = vitePath.replace(/(^|\/)index\.html$/, '')
  return `/${trimmed}`
}

function matchesPattern(path: string, pattern: string): boolean {
  const pathSegments = path.split('/').filter(Boolean)
  const patternSegments = pattern.split('/').filter(Boolean)
  if (pathSegments.length !== patternSegments.length) return false
  return patternSegments.every(
    (segment, i) => segment.startsWith(':') || segment === pathSegments[i]
  )
}

interface RouteResult {
  route: string
  checks: { name: string; pass: boolean; detail?: string }[]
}

const results: RouteResult[] = []

const routePaths = ROUTES.map(({ vitePath }) => pathFromVitePath(vitePath))
const definedPatterns = extractRoutePatterns(join('viteapp', 'routes.tsx'))
const uncoveredPatterns = definedPatterns.filter(
  (pattern) => !routePaths.some((path) => matchesPattern(path, pattern))
)

let driftFailed = false
if (uncoveredPatterns.length > 0) {
  driftFailed = true
  console.log('Route-list drift: patterns in viteapp/routes.tsx not covered by ROUTES above\n')
  for (const pattern of uncoveredPatterns) {
    console.log(`    ✗ ${pattern}`)
  }
  console.log('')
}

for (const { route, nextPath, vitePath } of ROUTES) {
  const nextFile = join(NEXT_ROOT, nextPath)
  const viteFile = join(VITE_ROOT, vitePath)

  const checks: RouteResult['checks'] = []

  if (!existsSync(nextFile)) {
    checks.push({ name: 'next-output-exists', pass: false, detail: `missing ${nextFile}` })
    results.push({ route, checks })
    continue
  }
  if (!existsSync(viteFile)) {
    checks.push({ name: 'vite-output-exists', pass: false, detail: `missing ${viteFile}` })
    results.push({ route, checks })
    continue
  }

  const nextHtml = readFileSync(nextFile, 'utf8')
  const viteHtml = readFileSync(viteFile, 'utf8')

  const nextTypes = jsonLdTypes(nextHtml)
  const viteTypes = jsonLdTypes(viteHtml)
  const missingTypes = nextTypes.filter((t) => !viteTypes.includes(t))
  checks.push({
    name: 'json-ld-types',
    pass: missingTypes.length === 0,
    detail:
      missingTypes.length > 0
        ? `next has [${nextTypes.join(', ')}], vite has [${viteTypes.join(', ')}] — missing [${missingTypes.join(', ')}]`
        : undefined,
  })

  const nextBreadcrumb = hasBreadcrumbNav(nextHtml)
  const viteBreadcrumb = hasBreadcrumbNav(viteHtml)
  checks.push({
    name: 'breadcrumb-nav',
    pass: !nextBreadcrumb || viteBreadcrumb,
    detail:
      nextBreadcrumb && !viteBreadcrumb ? 'next has a breadcrumb nav, vite does not' : undefined,
  })

  const nextTitle = extractTitle(nextHtml)
  const viteTitle = extractTitle(viteHtml)
  checks.push({
    name: 'title',
    pass: !nextTitle || nextTitle === viteTitle,
    detail: nextTitle !== viteTitle ? `next="${nextTitle}" vite="${viteTitle}"` : undefined,
  })

  const nextDesc = extractMeta(nextHtml, 'description')
  const viteDesc = extractMeta(viteHtml, 'description')
  checks.push({
    name: 'meta-description',
    pass: !nextDesc || nextDesc === viteDesc,
    detail: nextDesc !== viteDesc ? `next="${nextDesc}" vite="${viteDesc}"` : undefined,
  })

  const nextCanonical = extractCanonical(nextHtml)
  const viteCanonical = extractCanonical(viteHtml)
  checks.push({
    name: 'canonical',
    pass: !nextCanonical || nextCanonical === viteCanonical,
    detail:
      nextCanonical !== viteCanonical
        ? `next="${nextCanonical}" vite="${viteCanonical}"`
        : undefined,
  })

  const nextHeadings = headingOutline(nextHtml)
  const viteHeadings = headingOutline(viteHtml)
  const headingsMatch = JSON.stringify(nextHeadings) === JSON.stringify(viteHeadings)
  checks.push({
    name: 'heading-outline',
    pass: headingsMatch,
    detail: headingsMatch
      ? undefined
      : `next=[${nextHeadings.join(' | ')}] vite=[${viteHeadings.join(' | ')}]`,
  })

  const nextLen = visibleTextLength(nextHtml)
  const viteLen = visibleTextLength(viteHtml)
  const floor = nextLen * (1 - CONTENT_LENGTH_TOLERANCE)
  checks.push({
    name: 'content-volume',
    pass: viteLen >= floor,
    detail:
      viteLen < floor
        ? `next=${nextLen} chars, vite=${viteLen} chars (floor ${Math.round(floor)}) — vite is likely a stub`
        : undefined,
  })

  results.push({ route, checks })
}

const CHECK_NAMES = [
  'json-ld-types',
  'breadcrumb-nav',
  'title',
  'meta-description',
  'canonical',
  'heading-outline',
  'content-volume',
]

const INTENTIONAL_PATH = join('scripts', 'route-parity-intentional-differences.json')
const intentionalDifferences: Record<string, string> = existsSync(INTENTIONAL_PATH)
  ? JSON.parse(readFileSync(INTENTIONAL_PATH, 'utf8'))
  : {}
for (const [key, reason] of Object.entries(intentionalDifferences)) {
  if (typeof reason !== 'string' || !reason.trim()) {
    throw new Error(`route-parity-intentional-differences.json: "${key}" has no reason`)
  }
}

console.log('Route parity check (Next vs. Vite)\n')
let failCount = 0
let intentionalCount = 0
const currentFailureKeys = new Set<string>()
const staleIntentional = new Set(Object.keys(intentionalDifferences))
for (const { route, checks } of results) {
  const failed = checks.filter((c) => !c.pass)
  const realFailed = failed.filter((c) => !intentionalDifferences[`${route}::${c.name}`])
  const status = realFailed.length === 0 ? 'PASS' : `FAIL (${realFailed.length})`
  console.log(`${status.padEnd(10)} ${route}`)
  for (const check of checks) {
    if (check.pass) continue
    const key = `${route}::${check.name}`
    const reason = intentionalDifferences[key]
    if (reason) {
      intentionalCount++
      staleIntentional.delete(key)
      console.log(`    ≈ ${check.name} (intentional difference): ${reason}`)
    } else {
      failCount++
      currentFailureKeys.add(key)
      console.log(`    ✗ ${check.name}: ${check.detail ?? ''}`)
    }
  }
}

if (staleIntentional.size > 0) {
  console.log('\nStale intentional-difference entries (no longer failing — remove them):')
  for (const key of staleIntentional) console.log(`    - ${key}`)
}

console.log(
  `\n${results.length} routes checked, ${failCount} check(s) failed across ${CHECK_NAMES.length} dimensions` +
    (intentionalCount > 0
      ? ` (${intentionalCount} additional documented intentional difference(s)).`
      : '.')
)

const BASELINE_PATH = join('scripts', 'route-parity-baseline.json')
const updateBaseline = process.argv.includes('--update-baseline')

if (updateBaseline) {
  const previousCount: number = existsSync(BASELINE_PATH)
    ? JSON.parse(readFileSync(BASELINE_PATH, 'utf8')).length
    : 0
  writeFileSync(BASELINE_PATH, JSON.stringify([...currentFailureKeys].sort(), null, 2) + '\n')
  if (currentFailureKeys.size > previousCount) {
    console.log(
      `\nBASELINE GREW: ${previousCount} -> ${currentFailureKeys.size} known failure(s). Say why in the PR description.`
    )
  } else if (currentFailureKeys.size < previousCount) {
    console.log(
      `\nBaseline shrank: ${previousCount} -> ${currentFailureKeys.size} known failure(s).`
    )
  } else {
    console.log(`\nBaseline unchanged: ${currentFailureKeys.size} known failure(s).`)
  }
} else {
  const baseline: string[] = existsSync(BASELINE_PATH)
    ? JSON.parse(readFileSync(BASELINE_PATH, 'utf8'))
    : []
  const baselineSet = new Set(baseline)
  const newFailures = [...currentFailureKeys].filter((k) => !baselineSet.has(k))
  const fixed = baseline.filter((k) => !currentFailureKeys.has(k))

  if (newFailures.length > 0) {
    console.log('\nNew failure(s) not present in the baseline:')
    for (const key of newFailures) console.log(`    ✗ ${key}`)
  }
  if (fixed.length > 0) {
    console.log(
      `\n${fixed.length} previously-baselined failure(s) now pass — run with --update-baseline to shrink the baseline.`
    )
  }

  if (driftFailed || newFailures.length > 0 || staleIntentional.size > 0) {
    process.exitCode = 1
  }
}
