import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

import { PACING_FAQS } from '../app/hyrox-pacing-calculator/faqs'
import { ATHX_FAQS } from '../app/athx-benchmark-calculator/faqs'
import { HYROX_GENERATOR_FAQS } from '../app/hyrox-workout-generator/faqs'
import { CORE_FAQS } from '../app/core-activation/faqs'
import { WOD_FAQS } from '../app/workout-generator/faqs'
import { HYROX_WOD_FAQS } from '../app/hyrox-wod/faqs'
import { listDailyWodDates, getDailyWodByDate } from '../lib/dailyWodArchive'
import { enrichDailyWod } from '../lib/dailyWodEnrichment'
import type { Faq } from '../lib/structuredData'

interface RouteCheck {
  route: string
  faqs?: Faq[]
  dynamic?: true
}

const MIN_BYTES = 20_000

const DATED_ROUTE_DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const datedWodFaqRoutes: RouteCheck[] = listDailyWodDates().map((dateKey) => {
  const snapshot = getDailyWodByDate(dateKey)
  const label = DATED_ROUTE_DATE_FORMAT.format(new Date(`${dateKey}T00:00:00Z`))
  const faqs = snapshot ? enrichDailyWod(snapshot.workout, snapshot.setup, label).faqs : []
  return { route: `hyrox-wod/${dateKey}`, faqs }
})

const ROUTES: RouteCheck[] = [
  { route: 'workout-generator', faqs: WOD_FAQS },
  { route: 'hyrox-workout-generator', faqs: HYROX_GENERATOR_FAQS },
  { route: 'hyrox-pacing-calculator', faqs: PACING_FAQS },
  { route: 'athx-benchmark-calculator', faqs: ATHX_FAQS },
  { route: 'deckofcards', dynamic: true },
  { route: 'kettlebell-complex-generator', dynamic: true },
  { route: 'core-activation', faqs: CORE_FAQS },
  { route: 'hyrox-wod', faqs: HYROX_WOD_FAQS },
  ...datedWodFaqRoutes,
]

const decodeEntities = (s: string) =>
  s
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<!-- -->/g, '')
    .replace(/\s+/g, ' ')

const failures: string[] = []

for (const { route, faqs, dynamic } of ROUTES) {
  const path = join('.next', 'server', 'app', `${route}.html`)
  const isStatic = existsSync(path)

  if (dynamic) {
    if (isStatic) {
      failures.push(
        `${route}: expected a dynamic route but found prerendered HTML — update ROUTES if this is intended`
      )
    }
    continue
  }

  if (!isStatic) {
    failures.push(
      `${route}: no prerendered HTML at ${path}. Either the route became dynamic (mark it in ROUTES) or it failed to prerender`
    )
    continue
  }

  const html = readFileSync(path, 'utf8')

  if (html.length < MIN_BYTES) {
    failures.push(
      `${route}: prerendered HTML is ${html.length} bytes, below the ${MIN_BYTES} floor — likely a nav-only shell`
    )
  }

  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length
  if (h1Count !== 1) {
    failures.push(`${route}: expected exactly one <h1> in prerendered HTML, found ${h1Count}`)
  }

  const flat = decodeEntities(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''))
  for (const faq of faqs ?? []) {
    for (const [field, text] of [
      ['question', faq.question],
      ['answer', faq.answer],
    ] as const) {
      if (!flat.includes(decodeEntities(text))) {
        failures.push(
          `${route}: FAQ ${field} is in the JSON-LD but not the visible prerendered HTML — "${text.slice(0, 60)}"`
        )
      }
    }
  }
}

if (failures.length > 0) {
  console.error('Prerender check failed:\n')
  for (const f of failures) console.error(`  ✗ ${f}`)
  console.error(
    `\n${failures.length} failure(s). A route that prerenders to an empty shell has no content for a crawler to rank.`
  )
  process.exit(1)
}

console.log(`Prerender check passed — ${ROUTES.length} routes have an <h1> and their FAQ content.`)
