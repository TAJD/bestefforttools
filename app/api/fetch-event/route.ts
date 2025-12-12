/**
 * HYRESULT Event Fetcher API
 * CORS proxy for fetching and parsing HYRESULT event pages
 */

import { NextResponse } from 'next/server'
import { parseHyresultHtml, isValidHyresultUrl } from '@/lib/hyresultParser'
import { getPresetEvent } from '@/lib/londonDoublesData'

const FETCH_TIMEOUT = 30000 // 30 seconds

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const url = searchParams.get('url')
    const presetId = searchParams.get('preset')

    // Handle preset data request
    if (presetId) {
      const preset = getPresetEvent(presetId)
      if (!preset) {
        return NextResponse.json({ error: `Preset not found: ${presetId}` }, { status: 404 })
      }
      return NextResponse.json(preset.data)
    }

    // Validate URL
    if (!url) {
      return NextResponse.json({ error: 'Missing url or preset parameter' }, { status: 400 })
    }

    if (!isValidHyresultUrl(url)) {
      return NextResponse.json(
        { error: 'Invalid HYRESULT URL. Expected format: https://www.hyresult.com/result/...' },
        { status: 400 }
      )
    }

    // Fetch the HYRESULT page
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT)

    let response: Response
    try {
      response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
      })
    } catch (fetchError) {
      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        return NextResponse.json({ error: 'Request timed out after 30 seconds' }, { status: 504 })
      }
      throw fetchError
    } finally {
      clearTimeout(timeoutId)
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch HYRESULT page: ${response.status} ${response.statusText}` },
        { status: response.status }
      )
    }

    const html = await response.text()

    // Parse the HTML and extract data
    const eventData = parseHyresultHtml(html)

    // Validate we got meaningful data
    if (!eventData.distributions.t_total || eventData.distributions.t_total.length === 0) {
      return NextResponse.json(
        { error: 'Could not extract distribution data from HYRESULT page' },
        { status: 422 }
      )
    }

    return NextResponse.json(eventData)
  } catch (err) {
    console.error('Error fetching HYRESULT event:', err)

    const message = err instanceof Error ? err.message : 'Unknown error occurred'
    return NextResponse.json({ error: `Failed to parse HYRESULT data: ${message}` }, { status: 500 })
  }
}
