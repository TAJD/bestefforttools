/**
 * London Doubles HYROX 2025 - Hardcoded Sample Data
 * Event: HYROX London 2025 - Doubles Men 30-34
 * Athletes: Tom Dickson & Thomas Swann
 */

import { HyresultEventData, PresetEvent, DistributionPoint } from '@/types/hyresult'

/**
 * Generate a realistic distribution curve
 * Creates a bell-curve-like distribution between min and max times
 */
function generateDistribution(
  minTime: number,
  maxTime: number,
  peakTime: number,
  totalCompetitors: number,
  steps: number = 50
): DistributionPoint[] {
  const distribution: DistributionPoint[] = []
  const range = maxTime - minTime
  const stepSize = range / steps

  for (let i = 0; i <= steps; i++) {
    const t = Math.round(minTime + i * stepSize)

    // Use a skewed normal distribution (more competitors near median)
    const normalizedPos = (t - minTime) / range
    const distanceFromPeak = Math.abs(t - peakTime) / range

    // Bell curve centered around peak, skewed slightly right
    const density = Math.exp(-Math.pow(distanceFromPeak * 3, 2))

    // Cumulative count (increases as time increases)
    const p = normalizedPos
    const c = Math.round(p * totalCompetitors * density + totalCompetitors * normalizedPos * 0.3)

    distribution.push({ t, c: Math.min(c, totalCompetitors), p: Math.min(p, 1) })
  }

  // Ensure first point is at percentile 0 and last at 1
  if (distribution.length > 0) {
    distribution[0].p = 0.001
    distribution[distribution.length - 1].p = 0.999
  }

  return distribution
}

/**
 * London Doubles 2025 Event Data
 * Total competitors in Doubles Men 30-34: ~3928
 */
const LONDON_DOUBLES_DATA: HyresultEventData = {
  eventName: 'HYROX London 2025',
  eventDate: '2025-01-18',
  eventLocation: 'ExCeL London, UK',
  totalCompetitors: 3928,

  distributions: {
    // Total time distribution (fastest ~55min, slowest ~2h30m)
    t_total: generateDistribution(3300, 9000, 5400, 3928, 60),

    // Running total distribution (8km total, fastest ~28min, slowest ~70min)
    t_ra: generateDistribution(1680, 4200, 2400, 3928, 50),

    // SkiErg (1000m) - fastest ~3min, slowest ~7min
    t_w1: generateDistribution(180, 420, 270, 3928, 40),

    // Sled Push (50m) - fastest ~1min, slowest ~4min
    t_w2: generateDistribution(60, 240, 120, 3928, 40),

    // Sled Pull (50m) - fastest ~2min, slowest ~6min
    t_w3: generateDistribution(120, 360, 200, 3928, 40),

    // Burpee Broad Jump (80m) - fastest ~2min, slowest ~7min
    t_w4: generateDistribution(120, 420, 270, 3928, 40),

    // Row (1000m) - fastest ~3min, slowest ~7min
    t_w5: generateDistribution(180, 420, 280, 3928, 40),

    // Farmers Carry (200m) - fastest ~1min, slowest ~4min
    t_w6: generateDistribution(60, 240, 100, 3928, 40),

    // Sandbag Lunges (100m) - fastest ~2min, slowest ~8min
    t_w7: generateDistribution(120, 480, 280, 3928, 40),

    // Wall Balls (100 reps) - fastest ~2min, slowest ~7min
    t_w8: generateDistribution(120, 420, 260, 3928, 40),
  },

  athleteData: {
    name: 'Tom Dickson & Thomas Swann',
    totalTime: 4910, // 1:21:50
    runningTotal: 2259, // ~37:39
    workoutTotal: 1932, // ~32:12
    roxzoneTime: 719, // ~11:59 transitions
    rank: 3194,
    ageGroupRank: 850,
    ageGroup: 'Doubles Men 30-34',
    workoutTimes: {
      w1: 287, // SkiErg: 4:47
      w2: 105, // Sled Push: 1:45
      w3: 233, // Sled Pull: 3:53
      w4: 296, // Burpee Broad Jump: 4:56
      w5: 299, // Row: 4:59
      w6: 107, // Farmers Carry: 1:47
      w7: 315, // Sandbag Lunges: 5:15
      w8: 290, // Wall Balls: 4:50
    },
    runningTimes: {
      r1: 252, // Run 1: 4:12
      r2: 267, // Run 2: 4:27
      r3: 278, // Run 3: 4:38
      r4: 283, // Run 4: 4:43
      r5: 289, // Run 5: 4:49
      r6: 295, // Run 6: 4:55
      r7: 298, // Run 7: 4:58
      r8: 297, // Run 8: 4:57
    },
  },
}

/**
 * Available preset events
 * Users can select these without entering a URL
 */
export const PRESET_EVENTS: PresetEvent[] = [
  {
    id: 'london-doubles-2025',
    label: 'London Doubles 2025 (Tom & Thomas)',
    description: 'HYROX London 2025 - Doubles Men 30-34',
    data: LONDON_DOUBLES_DATA,
  },
]

/**
 * Get preset event by ID
 */
export function getPresetEvent(id: string): PresetEvent | undefined {
  return PRESET_EVENTS.find((event) => event.id === id)
}

/**
 * Default preset for blog post
 */
export const DEFAULT_PRESET_ID = 'london-doubles-2025'

export { LONDON_DOUBLES_DATA }
