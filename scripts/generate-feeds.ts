import fs from 'node:fs'
import path from 'node:path'
import config from '../config'
import { getAllPostsMetadata } from '../lib/blog'
import { escapeXml } from '../lib/xmlEscape'
import { getDailyWodByDate, listDailyWodDates } from '../lib/dailyWodArchive'
import { enrichDailyWod } from '../lib/dailyWodEnrichment'
import { buildHyroxWodShareSpec } from '../lib/hyroxWodSharePayload'
import { shareSpecToText } from '../lib/sharePayload'

const outDir = path.join(process.cwd(), 'dist')

const HYROX_FEED_LIMIT = 30

const HYROX_DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

function renderBlogRss(): string {
  const posts = getAllPostsMetadata()
  const lastBuildDate = posts[0] ? new Date(posts[0].date).toUTCString() : new Date().toUTCString()

  const items = posts
    .map((post) => {
      const url = `${config.appUrl}/blog/${post.slug}`
      const pubDate = new Date(post.date).toUTCString()
      const categories = post.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join('\n')
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.description)}</description>
      <pubDate>${pubDate}</pubDate>
      <author>noreply@ironvolume.com (${escapeXml(post.author)})</author>
${categories}
    </item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Iron Volume Blog</title>
    <link>${config.appUrl}/blog</link>
    <atom:link href="${config.appUrl}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice.</description>
    <language>en-gb</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${items}
  </channel>
</rss>`
}

function renderBlogAtom(): string {
  const posts = getAllPostsMetadata()
  const updated = posts[0] ? new Date(posts[0].date).toISOString() : new Date().toISOString()

  const entries = posts
    .map((post) => {
      const url = `${config.appUrl}/blog/${post.slug}`
      const published = new Date(post.date).toISOString()
      const categories = post.tags
        .map((tag) => `    <category term="${escapeXml(tag)}" />`)
        .join('\n')
      return `  <entry>
    <title>${escapeXml(post.title)}</title>
    <link href="${url}" />
    <id>${url}</id>
    <updated>${published}</updated>
    <published>${published}</published>
    <author><name>${escapeXml(post.author)}</name></author>
    <summary>${escapeXml(post.description)}</summary>
${categories}
  </entry>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Iron Volume Blog</title>
  <link href="${config.appUrl}/blog" />
  <link href="${config.appUrl}/atom.xml" rel="self" />
  <id>${config.appUrl}/blog</id>
  <updated>${updated}</updated>
  <subtitle>Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice.</subtitle>
${entries}
</feed>`
}

function renderHyroxWodRss(): string {
  const snapshots = listDailyWodDates()
    .slice(0, HYROX_FEED_LIMIT)
    .map(getDailyWodByDate)
    .filter((s) => s !== null)

  const lastBuildDate =
    snapshots.length > 0
      ? new Date(Math.max(...snapshots.map((s) => Date.parse(s.generatedAt)))).toUTCString()
      : new Date().toUTCString()

  const items = snapshots
    .map((snapshot) => {
      const label = HYROX_DATE_FORMAT.format(new Date(`${snapshot.dateKey}T00:00:00Z`))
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
      const pubDate = new Date(`${snapshot.dateKey}T00:05:00Z`).toUTCString()
      return `    <item>
      <title>${escapeXml(`HYROX WOD for ${label}`)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(description)}</description>
      <pubDate>${pubDate}</pubDate>
    </item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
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
}

function main() {
  fs.mkdirSync(path.join(outDir, 'hyrox-wod'), { recursive: true })
  fs.writeFileSync(path.join(outDir, 'feed.xml'), renderBlogRss())
  fs.writeFileSync(path.join(outDir, 'atom.xml'), renderBlogAtom())
  fs.writeFileSync(path.join(outDir, 'hyrox-wod', 'feed.xml'), renderHyroxWodRss())
  console.log('generated feed.xml, atom.xml, hyrox-wod/feed.xml')
}

main()
