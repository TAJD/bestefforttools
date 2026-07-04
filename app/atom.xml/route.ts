import { getAllPostsMetadata } from '@/lib/blog'
import config from '@/config'

export const revalidate = 3600

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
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

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Iron Volume Blog</title>
  <link href="${config.appUrl}/blog" />
  <link href="${config.appUrl}/atom.xml" rel="self" />
  <id>${config.appUrl}/blog</id>
  <updated>${updated}</updated>
  <subtitle>Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice.</subtitle>
${entries}
</feed>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
