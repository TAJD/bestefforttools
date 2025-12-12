import { describe, it, expect } from 'vitest'
import {
  formatMinSec,
  formatHourMinSec,
  parseMinSec,
  calculatePercentile,
  estimateRank,
  calculateTotalTime,
  calculatePerformance,
  getPerformanceTier,
  getTierCutoffs,
  sumWorkoutTimes,
  calculateAveragePace,
  clamp,
} from './hyresultUtils'
import { DistributionPoint, AdjustedTimes } from '@/types/hyresult'

describe('Time Formatting', () => {
  describe('formatMinSec', () => {
    it('should format seconds to MM:SS', () => {
      expect(formatMinSec(0)).toBe('00:00')
      expect(formatMinSec(60)).toBe('01:00')
      expect(formatMinSec(90)).toBe('01:30')
      expect(formatMinSec(287)).toBe('04:47')
      expect(formatMinSec(3599)).toBe('59:59')
    })

    it('should handle edge cases', () => {
      expect(formatMinSec(1)).toBe('00:01')
      expect(formatMinSec(59)).toBe('00:59')
    })
  })

  describe('formatHourMinSec', () => {
    it('should format seconds to H:MM:SS', () => {
      expect(formatHourMinSec(0)).toBe('0:00:00')
      expect(formatHourMinSec(60)).toBe('0:01:00')
      expect(formatHourMinSec(3600)).toBe('1:00:00')
      expect(formatHourMinSec(4910)).toBe('1:21:50')
      expect(formatHourMinSec(7325)).toBe('2:02:05')
    })
  })

  describe('parseMinSec', () => {
    it('should parse MM:SS to seconds', () => {
      expect(parseMinSec('00:00')).toBe(0)
      expect(parseMinSec('01:00')).toBe(60)
      expect(parseMinSec('04:47')).toBe(287)
      expect(parseMinSec('10:30')).toBe(630)
    })

    it('should handle invalid input', () => {
      expect(parseMinSec('')).toBe(0)
      expect(parseMinSec('invalid')).toBe(0)
    })
  })
})

describe('Percentile Calculations', () => {
  const sampleDistribution: DistributionPoint[] = [
    { t: 3000, c: 100, p: 0.05 },
    { t: 3600, c: 500, p: 0.25 },
    { t: 4200, c: 1000, p: 0.5 },
    { t: 4800, c: 1500, p: 0.75 },
    { t: 5400, c: 1900, p: 0.95 },
  ]

  describe('calculatePercentile', () => {
    it('should return correct percentile for exact match', () => {
      expect(calculatePercentile(3600, sampleDistribution)).toBeCloseTo(0.25, 2)
      expect(calculatePercentile(4200, sampleDistribution)).toBeCloseTo(0.5, 2)
    })

    it('should interpolate between points', () => {
      // Midpoint between 3600 (0.25) and 4200 (0.5) is 3900, should be ~0.375
      const result = calculatePercentile(3900, sampleDistribution)
      expect(result).toBeGreaterThan(0.25)
      expect(result).toBeLessThan(0.5)
    })

    it('should handle edge cases at boundaries', () => {
      expect(calculatePercentile(2500, sampleDistribution)).toBe(0.05) // Below min
      expect(calculatePercentile(6000, sampleDistribution)).toBe(0.95) // Above max
    })

    it('should return 0.5 for empty distribution', () => {
      expect(calculatePercentile(4000, [])).toBe(0.5)
    })
  })

  describe('estimateRank', () => {
    it('should calculate rank from percentile', () => {
      expect(estimateRank(0.5, 1000)).toBe(500)
      expect(estimateRank(0.1, 1000)).toBe(100)
      expect(estimateRank(0.01, 1000)).toBe(10)
    })

    it('should never return 0', () => {
      expect(estimateRank(0.0001, 1000)).toBe(1)
    })
  })
})

describe('Performance Calculations', () => {
  describe('calculateTotalTime', () => {
    it('should sum running, workout, and roxzone times', () => {
      const adjusted: AdjustedTimes = {
        runningPacePerKm: 300, // 5:00/km
        workoutTimes: {
          w1: 300,
          w2: 120,
          w3: 200,
          w4: 300,
          w5: 300,
          w6: 100,
          w7: 300,
          w8: 280,
        },
      }
      const roxzoneTime = 600

      // Running: 300 * 8 = 2400
      // Workouts: 300+120+200+300+300+100+300+280 = 1900
      // Roxzone: 600
      // Total: 4900
      expect(calculateTotalTime(adjusted, roxzoneTime)).toBe(4900)
    })
  })

  describe('calculatePerformance', () => {
    const distribution: DistributionPoint[] = [
      { t: 4000, c: 500, p: 0.25 },
      { t: 5000, c: 1000, p: 0.5 },
      { t: 6000, c: 1500, p: 0.75 },
    ]

    it('should calculate improved performance', () => {
      const adjusted: AdjustedTimes = {
        runningPacePerKm: 275, // Faster than original
        workoutTimes: {
          w1: 250,
          w2: 90,
          w3: 180,
          w4: 250,
          w5: 250,
          w6: 90,
          w7: 280,
          w8: 250,
        },
      }

      const result = calculatePerformance(adjusted, 700, 1000, 2000, distribution)

      expect(result.totalTime).toBeLessThan(5000)
      expect(result.rankChange).toBeGreaterThan(0) // Improved
    })
  })

  describe('getPerformanceTier', () => {
    it('should return correct tier for percentile', () => {
      expect(getPerformanceTier(0.05).name).toBe('Elite')
      expect(getPerformanceTier(0.15).name).toBe('Competitive')
      expect(getPerformanceTier(0.35).name).toBe('Above Average')
      expect(getPerformanceTier(0.6).name).toBe('Average')
      expect(getPerformanceTier(0.85).name).toBe('Finisher')
    })
  })

  describe('getTierCutoffs', () => {
    it('should return tier cutoffs from distribution', () => {
      const distribution: DistributionPoint[] = [
        { t: 3600, c: 200, p: 0.1 },
        { t: 4200, c: 500, p: 0.25 },
        { t: 4800, c: 1000, p: 0.5 },
        { t: 5400, c: 1500, p: 0.75 },
        { t: 6000, c: 2000, p: 1.0 },
      ]

      const cutoffs = getTierCutoffs(distribution)

      expect(cutoffs.length).toBe(5)
      expect(cutoffs[0].tier.name).toBe('Elite')
      expect(cutoffs[0].cutoffTime).toBeGreaterThan(0)
    })

    it('should handle empty distribution', () => {
      expect(getTierCutoffs([])).toEqual([])
    })
  })
})

describe('Utility Functions', () => {
  describe('sumWorkoutTimes', () => {
    it('should sum all workout times', () => {
      const times = {
        w1: 100,
        w2: 100,
        w3: 100,
        w4: 100,
        w5: 100,
        w6: 100,
        w7: 100,
        w8: 100,
      }
      expect(sumWorkoutTimes(times)).toBe(800)
    })
  })

  describe('calculateAveragePace', () => {
    it('should calculate average pace per km', () => {
      // 8km total, so 2400 / 8 = 300
      expect(calculateAveragePace(2400)).toBe(300)
    })
  })

  describe('clamp', () => {
    it('should clamp values within range', () => {
      expect(clamp(50, 0, 100)).toBe(50)
      expect(clamp(-10, 0, 100)).toBe(0)
      expect(clamp(150, 0, 100)).toBe(100)
    })
  })
})
