/**
 * HYRESULT HTML Parser
 * Extracts distribution and athlete data from HYRESULT event pages
 */

import {
  HyresultEventData,
  EventDistributions,
  AthleteData,
  DistributionPoint,
  WorkoutTimes,
  RunningTimes,
} from '@/types/hyresult'

/**
 * Parse HYRESULT HTML and extract event data
 * HYRESULT embeds data in a Next.js __NEXT_DATA__ script tag
 */
export function parseHyresultHtml(html: string): HyresultEventData {
  // Find the __NEXT_DATA__ script tag
  const nextDataMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)

  if (!nextDataMatch || !nextDataMatch[1]) {
    throw new Error('Could not find __NEXT_DATA__ in HYRESULT page')
  }

  let nextData: Record<string, unknown>
  try {
    nextData = JSON.parse(nextDataMatch[1])
  } catch {
    throw new Error('Failed to parse __NEXT_DATA__ JSON')
  }

  // Navigate to the page props where the data is stored
  const pageProps = (nextData.props as Record<string, unknown>)?.pageProps as Record<
    string,
    unknown
  >
  if (!pageProps) {
    throw new Error('Could not find pageProps in HYRESULT data')
  }

  // Extract distributions
  const distributions = extractDistributions(pageProps)

  // Extract athlete data
  const athleteData = extractAthleteData(pageProps)

  // Extract event metadata
  const eventInfo = extractEventInfo(pageProps)

  return {
    ...eventInfo,
    distributions,
    athleteData,
  }
}

/**
 * Extract distribution arrays from page props
 */
function extractDistributions(pageProps: Record<string, unknown>): EventDistributions {
  const stats = pageProps.stats as Record<string, unknown> | undefined
  const distributions = (stats?.distributions || pageProps.distributions) as Record<
    string,
    unknown
  >

  if (!distributions) {
    throw new Error('Could not find distribution data')
  }

  const parseDistArray = (key: string): DistributionPoint[] => {
    const arr = distributions[key] as Array<{ t: number; c: number; p: number }> | undefined
    if (!arr || !Array.isArray(arr)) {
      // Return empty array if distribution not found
      return []
    }
    return arr.map((item) => ({
      t: item.t,
      c: item.c,
      p: item.p,
    }))
  }

  return {
    t_total: parseDistArray('t_total'),
    t_ra: parseDistArray('t_ra'),
    t_w1: parseDistArray('t_w1'),
    t_w2: parseDistArray('t_w2'),
    t_w3: parseDistArray('t_w3'),
    t_w4: parseDistArray('t_w4'),
    t_w5: parseDistArray('t_w5'),
    t_w6: parseDistArray('t_w6'),
    t_w7: parseDistArray('t_w7'),
    t_w8: parseDistArray('t_w8'),
  }
}

/**
 * Extract athlete-specific data
 */
function extractAthleteData(pageProps: Record<string, unknown>): AthleteData {
  const result = pageProps.result as Record<string, unknown> | undefined
  const athlete = pageProps.athlete as Record<string, unknown> | undefined

  const data = result || athlete || pageProps

  // Extract times - these may be in different formats
  const times = (data.times || data.splits || {}) as Record<string, number>
  const workouts = (data.workouts || data.stations || times) as Record<string, number>

  // Build workout times
  const workoutTimes: WorkoutTimes = {
    w1: workouts.w1 || workouts.skierg || 0,
    w2: workouts.w2 || workouts.sledpush || 0,
    w3: workouts.w3 || workouts.sledpull || 0,
    w4: workouts.w4 || workouts.burpee || 0,
    w5: workouts.w5 || workouts.row || 0,
    w6: workouts.w6 || workouts.farmers || 0,
    w7: workouts.w7 || workouts.lunges || 0,
    w8: workouts.w8 || workouts.wallballs || 0,
  }

  // Build running times if available
  const runningTimes: RunningTimes = {
    r1: times.r1 || 0,
    r2: times.r2 || 0,
    r3: times.r3 || 0,
    r4: times.r4 || 0,
    r5: times.r5 || 0,
    r6: times.r6 || 0,
    r7: times.r7 || 0,
    r8: times.r8 || 0,
  }

  // Calculate totals
  const workoutTotal = Object.values(workoutTimes).reduce((sum, t) => sum + t, 0)
  const runningTotal = Object.values(runningTimes).reduce((sum, t) => sum + t, 0)

  return {
    name: (data.name as string) || (data.athleteName as string) || 'Unknown Athlete',
    totalTime: (data.totalTime as number) || (data.total as number) || 0,
    runningTotal: (data.runningTotal as number) || runningTotal,
    workoutTotal: (data.workoutTotal as number) || workoutTotal,
    roxzoneTime: (data.roxzoneTime as number) || (data.transitions as number) || 0,
    rank: (data.rank as number) || (data.position as number) || 0,
    ageGroupRank: data.ageGroupRank as number | undefined,
    ageGroup: data.ageGroup as string | undefined,
    workoutTimes,
    runningTimes,
  }
}

/**
 * Extract event metadata
 */
function extractEventInfo(pageProps: Record<string, unknown>): {
  eventName: string
  eventDate: string
  eventLocation: string
  totalCompetitors: number
} {
  const event = pageProps.event as Record<string, unknown> | undefined
  const meta = pageProps.meta as Record<string, unknown> | undefined
  const stats = pageProps.stats as Record<string, unknown> | undefined

  return {
    eventName:
      (event?.name as string) || (meta?.eventName as string) || (pageProps.title as string) || '',
    eventDate: (event?.date as string) || (meta?.date as string) || '',
    eventLocation: (event?.location as string) || (meta?.location as string) || '',
    totalCompetitors:
      (stats?.totalCompetitors as number) ||
      (pageProps.totalCompetitors as number) ||
      (meta?.competitors as number) ||
      0,
  }
}

/**
 * Validate HYRESULT URL format
 */
export function isValidHyresultUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.hostname === 'www.hyresult.com' && parsed.pathname.startsWith('/result/')
  } catch {
    return false
  }
}
