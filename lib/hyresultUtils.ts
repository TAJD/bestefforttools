/**
 * HYRESULT Utility Functions
 * Time formatting, percentile calculations, and performance analysis
 */

import {
  DistributionPoint,
  WorkoutTimes,
  AdjustedTimes,
  PerformanceResult,
  RUNNING_CONFIG,
  PERFORMANCE_TIERS,
  PerformanceTier,
} from '@/types/hyresult'

/**
 * Format seconds to MM:SS
 */
export function formatMinSec(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

/**
 * Format seconds to H:MM:SS
 */
export function formatHourMinSec(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = Math.round(seconds % 60)
  return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

/**
 * Parse MM:SS string to seconds
 */
export function parseMinSec(timeStr: string): number {
  const parts = timeStr.split(':')
  if (parts.length !== 2) return 0
  return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10)
}

/**
 * Calculate percentile using linear interpolation
 * Lower time = better percentile (closer to 0)
 */
export function calculatePercentile(time: number, distribution: DistributionPoint[]): number {
  if (!distribution || distribution.length === 0) return 0.5

  // Sort by time ascending
  const sorted = [...distribution].sort((a, b) => a.t - b.t)

  // Handle edge cases
  if (time <= sorted[0].t) return sorted[0].p
  if (time >= sorted[sorted.length - 1].t) return sorted[sorted.length - 1].p

  // Find bracketing points and interpolate
  for (let i = 0; i < sorted.length - 1; i++) {
    if (time >= sorted[i].t && time < sorted[i + 1].t) {
      const ratio = (time - sorted[i].t) / (sorted[i + 1].t - sorted[i].t)
      return sorted[i].p + ratio * (sorted[i + 1].p - sorted[i].p)
    }
  }

  return 0.5
}

/**
 * Estimate rank from percentile and total competitors
 */
export function estimateRank(percentile: number, totalCompetitors: number): number {
  return Math.max(1, Math.round(percentile * totalCompetitors))
}

/**
 * Calculate total time from adjusted values
 */
export function calculateTotalTime(adjusted: AdjustedTimes, roxzoneTime: number): number {
  const runningTotal = adjusted.runningPacePerKm * RUNNING_CONFIG.totalDistance
  const workoutTotal = Object.values(adjusted.workoutTimes).reduce((sum, t) => sum + t, 0)
  return runningTotal + workoutTotal + roxzoneTime
}

/**
 * Calculate performance result with rank change
 */
export function calculatePerformance(
  adjusted: AdjustedTimes,
  roxzoneTime: number,
  originalRank: number,
  totalCompetitors: number,
  distribution: DistributionPoint[]
): PerformanceResult {
  const totalTime = calculateTotalTime(adjusted, roxzoneTime)
  const percentile = calculatePercentile(totalTime, distribution)
  const estimatedRank = estimateRank(percentile, totalCompetitors)
  const rankChange = originalRank - estimatedRank // Positive = improved

  return {
    totalTime,
    percentile,
    estimatedRank,
    rankChange,
  }
}

/**
 * Get performance tier for a percentile
 */
export function getPerformanceTier(percentile: number): PerformanceTier {
  const pct = percentile * 100
  return (
    PERFORMANCE_TIERS.find((tier) => pct >= tier.percentileMin && pct < tier.percentileMax) ||
    PERFORMANCE_TIERS[PERFORMANCE_TIERS.length - 1]
  )
}

/**
 * Calculate tier cutoff times from distribution
 */
export function getTierCutoffs(
  distribution: DistributionPoint[]
): Array<{ tier: PerformanceTier; cutoffTime: number }> {
  if (!distribution || distribution.length === 0) return []

  return PERFORMANCE_TIERS.map((tier) => {
    // Find time at the max percentile boundary for this tier
    const targetPercentile = tier.percentileMax / 100
    const sorted = [...distribution].sort((a, b) => a.p - b.p)

    // Find the closest point
    let cutoffTime = 0
    for (let i = 0; i < sorted.length - 1; i++) {
      if (sorted[i].p <= targetPercentile && sorted[i + 1].p >= targetPercentile) {
        // Interpolate
        const ratio =
          (targetPercentile - sorted[i].p) / (sorted[i + 1].p - sorted[i].p || 0.001)
        cutoffTime = sorted[i].t + ratio * (sorted[i + 1].t - sorted[i].t)
        break
      }
    }

    // Fallback to last point if not found
    if (cutoffTime === 0 && sorted.length > 0) {
      cutoffTime = sorted[sorted.length - 1].t
    }

    return { tier, cutoffTime }
  })
}

/**
 * Get workout totals from times
 */
export function sumWorkoutTimes(times: WorkoutTimes): number {
  return Object.values(times).reduce((sum, t) => sum + t, 0)
}

/**
 * Calculate average running pace from total and distance
 */
export function calculateAveragePace(runningTotal: number): number {
  return runningTotal / RUNNING_CONFIG.totalDistance
}

/**
 * Clamp a value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * Debounce function for slider updates
 */
export function debounce<T extends (...args: Parameters<T>) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}
