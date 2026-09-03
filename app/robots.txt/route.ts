import config from '@/config'

export const dynamic = 'force-static'

export function GET() {
  const body = `User-Agent: *\nAllow: /\n\nSitemap: ${config.appUrl}/sitemap.xml\n`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
