/**
 * Lightweight uptime endpoint. Designed for cheap external monitors
 * (UptimeRobot, BetterStack, Healthchecks.io) — returns a 200 with a tiny
 * JSON body and a Cache-Control header that prevents CDN caching so the
 * monitor sees the live process, not a stale edge.
 *
 * Intentionally does NOT touch downstream services (Notion, MDX compile)
 * — those would couple the health signal to integration availability and
 * are better surfaced as separate checks.
 */

export const dynamic = 'force-dynamic'

export async function GET() {
  return new Response(
    JSON.stringify({
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  )
}
