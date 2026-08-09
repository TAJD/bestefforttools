import { describe, it, expect } from 'vitest'
import { calculatePacing, formatDuration } from './hyroxPacingCalculator'
import { WorkoutValidationError } from './hyroxWorkoutGenerator'

describe('formatDuration', () => {
  it('formats under an hour as mm:ss', () => {
    expect(formatDuration(90)).toBe('01:30')
    expect(formatDuration(3599)).toBe('59:59')
  })

  it('formats >= 3600s as h:mm:ss', () => {
    expect(formatDuration(3600)).toBe('1:00:00')
    expect(formatDuration(5400)).toBe('1:30:00')
  })
})

describe('calculatePacing', () => {
  const GOAL_CASES = [3600, 4200, 4800, 5400, 6300, 7200, 4001, 5237]

  it.each(GOAL_CASES)('splits + rox sum exactly to goalSeconds=%i', (goalSeconds) => {
    const result = calculatePacing({ goalSeconds, division: 'open' })
    const total = result.segments.reduce((acc, s) => acc + s.seconds, 0)
    expect(total).toBe(goalSeconds)
  })

  it('produces exactly 17 segments (16 alternating + rox)', () => {
    const result = calculatePacing({ goalSeconds: 5400, division: 'open' })
    expect(result.segments).toHaveLength(17)
    // First segment is Run 1
    expect(result.segments[0].kind).toBe('run')
    expect(result.segments[0].label).toBe('Run 1 (1 km)')
    // Second segment is first station (SkiErg)
    expect(result.segments[1].kind).toBe('station')
    expect(result.segments[1].label).toBe('SkiErg')
    // Last station before rox is Wall Balls at index 15
    expect(result.segments[15].label).toBe('Wall Balls')
    // Final segment is rox
    expect(result.segments[16].kind).toBe('rox')
    expect(result.segments[16].label).toBe('RoxZone')
  })

  it('cumulative of last segment equals goalSeconds', () => {
    const goalSeconds = 5400
    const result = calculatePacing({ goalSeconds, division: 'open' })
    const last = result.segments[result.segments.length - 1]
    expect(last.cumulativeSeconds).toBe(goalSeconds)
  })

  it('cumulative is monotonically increasing', () => {
    const result = calculatePacing({ goalSeconds: 4800, division: 'open' })
    for (let i = 1; i < result.segments.length; i++) {
      expect(result.segments[i].cumulativeSeconds).toBeGreaterThan(
        result.segments[i - 1].cumulativeSeconds
      )
    }
  })

  it('fast goal (1800s) keeps all segments positive', () => {
    const result = calculatePacing({ goalSeconds: 1800, division: 'open' })
    for (const seg of result.segments) {
      expect(seg.seconds).toBeGreaterThan(0)
    }
  })

  it('slow goal (10800s) keeps all segments positive', () => {
    const result = calculatePacing({ goalSeconds: 10800, division: 'open' })
    for (const seg of result.segments) {
      expect(seg.seconds).toBeGreaterThan(0)
    }
  })

  it('bias +0.2 still sums to goal and keeps every segment > 0', () => {
    const goalSeconds = 5400
    const result = calculatePacing({ goalSeconds, division: 'open', runStationBias: 0.2 })
    const total = result.segments.reduce((acc, s) => acc + s.seconds, 0)
    expect(total).toBe(goalSeconds)
    for (const seg of result.segments) {
      expect(seg.seconds).toBeGreaterThan(0)
    }
  })

  it('bias -0.2 still sums to goal and keeps every segment > 0', () => {
    const goalSeconds = 5400
    const result = calculatePacing({ goalSeconds, division: 'open', runStationBias: -0.2 })
    const total = result.segments.reduce((acc, s) => acc + s.seconds, 0)
    expect(total).toBe(goalSeconds)
    for (const seg of result.segments) {
      expect(seg.seconds).toBeGreaterThan(0)
    }
  })

  it('division multipliers change station distribution but total still equals goal', () => {
    const goalSeconds = 5400
    const open = calculatePacing({ goalSeconds, division: 'open' })
    const pro = calculatePacing({ goalSeconds, division: 'pro' })
    expect(pro.segments.reduce((a, s) => a + s.seconds, 0)).toBe(goalSeconds)
    // Pro Sled Push should be > Open Sled Push (×1.19 before normalization shifts weight)
    const openSledPush = open.segments.find((s) => s.label === 'Sled Push')!
    const proSledPush = pro.segments.find((s) => s.label === 'Sled Push')!
    expect(proSledPush.seconds).toBeGreaterThan(openSledPush.seconds)
  })

  it('doubles is NOT flagged as provisional (sourced data)', () => {
    const result = calculatePacing({ goalSeconds: 5400, division: 'doubles' })
    expect(result.isProvisional).toBe(false)
  })

  it('adaptive is flagged as provisional', () => {
    const result = calculatePacing({ goalSeconds: 5400, division: 'adaptive' })
    expect(result.isProvisional).toBe(true)
  })

  it('open is not provisional', () => {
    const result = calculatePacing({ goalSeconds: 5400, division: 'open' })
    expect(result.isProvisional).toBe(false)
  })

  it('throws WorkoutValidationError for goalSeconds = 0', () => {
    expect(() => calculatePacing({ goalSeconds: 0, division: 'open' })).toThrow(
      WorkoutValidationError
    )
  })

  it('throws WorkoutValidationError for negative goalSeconds', () => {
    expect(() => calculatePacing({ goalSeconds: -100, division: 'open' })).toThrow(
      WorkoutValidationError
    )
  })

  it('throws WorkoutValidationError for NaN goalSeconds', () => {
    expect(() => calculatePacing({ goalSeconds: NaN, division: 'open' })).toThrow(
      WorkoutValidationError
    )
  })

  it('throws WorkoutValidationError for goalSeconds below minimum (1799)', () => {
    expect(() => calculatePacing({ goalSeconds: 1799, division: 'open' })).toThrow(
      WorkoutValidationError
    )
  })

  it('throws WorkoutValidationError for goalSeconds above maximum (10801)', () => {
    expect(() => calculatePacing({ goalSeconds: 10801, division: 'open' })).toThrow(
      WorkoutValidationError
    )
  })

  it('SkiErg segment has pacePer500m', () => {
    const result = calculatePacing({ goalSeconds: 5400, division: 'open' })
    const skiErg = result.segments.find((s) => s.label === 'SkiErg')!
    expect(skiErg.pacePer500m).toBeDefined()
  })

  it('Rowing segment has pacePer500m', () => {
    const result = calculatePacing({ goalSeconds: 5400, division: 'open' })
    const rowing = result.segments.find((s) => s.label === 'Rowing')!
    expect(rowing.pacePer500m).toBeDefined()
  })

  it('run segments have pacePerKm', () => {
    const result = calculatePacing({ goalSeconds: 5400, division: 'open' })
    const runs = result.segments.filter((s) => s.kind === 'run')
    for (const r of runs) {
      expect(r.pacePerKm).toBeDefined()
    }
  })
})
