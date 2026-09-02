import { getDailyWodByDate, listDailyWodDates } from '@/lib/dailyWodArchive'
import { enrichDailyWod } from '@/lib/dailyWodEnrichment'
import { buildHyroxWodShareSpec } from '@/lib/hyroxWodSharePayload'
import { shareSpecToText } from '@/lib/sharePayload'
import { escapeXml } from '@/lib/xmlEscape'
import config from '@/config'

export const revalidate = 3600

const FEED_LIMIT = 30

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export async function GET() {
  const dates = listDailyWodDates().slice(0, FEED_LIMIT)
  const snapshots = dates
    .map((dateKey) => getDailyWodByDate(dateKey))
    .filter((snapshot): snapshot is NonNullable<typeof snapshot> => snapshot !== null)

  const lastBuildDate = snapshots[0]
    ? new Date(snapshots[0].generatedAt).toUTCString()
    : new Date().toUTCString()

  const items = snapshots
    .map((snapshot) => {
      const label = DATE_FORMAT.format(new Date(`${snapshot.dateKey}T00:00:00Z`))
      const enrichment = enrichDailyWod(snapshot.workout, snapshot.setup, label)
      const spec = buildHyroxWodShareSpec({
        workout: snapshot.workout,
        format: snapshot.setup.format,
        exerciseIds: snapshot.setup.exerciseIds,
        durationMinutes: snapshot.setup.durationMinutes!,
        intervalSeconds: snapshot.setup.intervalSeconds!,
        workSeconds: snapshot.setup.workSeconds!,
        restSeconds: snapshot.setup.restSeconds!,
        totalRounds: snapshot.setup.totalRounds!,
        seed: snapshot.seed,
      })
      const url = `${config.appUrl}/hyrox-wod/${snapshot.dateKey}`
      const description = `${shareSpecToText(spec)}\n\nEstimated time: ${enrichment.estimatedMinutes} min`
      const pubDate = new Date(snapshot.generatedAt).toUTCString()
      return `    <item>
      <title>${escapeXml(`HYROX WOD for ${label}`)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(description)}</description>
      <pubDate>${pubDate}</pubDate>
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>HYROX Workout of the Day | Iron Volume</title>
    <link>${config.appUrl}/hyrox-wod</link>
    <atom:link href="${config.appUrl}/hyrox-wod/feed.xml" rel="self" type="application/rss+xml" />
    <description>A new HYROX WOD every day, the same for everyone.</description>
    <language>en-gb</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
