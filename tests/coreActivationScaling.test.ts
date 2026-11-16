import { describe, expect, it } from 'vitest'
import { CORE_EXERCISES } from '@/lib/coreActivationConstants'

const all = Object.values(CORE_EXERCISES).flat()

describe('advanced backbends carry a scaling note (IV-408)', () => {
  it.each(['Wheel Pose', 'Camel Pose'])('%s has an easier option and a skip condition', (name) => {
    const matches = all.filter((e) => e.name === name)
    expect(matches.length).toBeGreaterThan(0)
    for (const pose of matches) {
      expect(pose.scaling).toMatch(/Easier:/)
      expect(pose.scaling).toMatch(/Skip it/)
    }
  })
})
