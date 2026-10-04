import { describe, it, expect } from 'vitest'
import { COMPLEX_MOVEMENTS, displayName } from './movements'
import { isLegalSequence } from './solver'
import { legalSequences } from './space'
import type { ComplexMovement } from '@/types/kettlebellComplex'

const byId = (id: string): ComplexMovement => {
  const movement = COMPLEX_MOVEMENTS.find((m) => m.id === id)
  if (!movement) throw new Error(`no such movement: ${id}`)
  return movement
}

describe('movement vocabulary', () => {
  it('no longer includes the farmer carry', () => {
    expect(COMPLEX_MOVEMENTS.some((m) => m.id === 'farmer-carry')).toBe(false)
  })

  it('keeps the farmer lunge as the two-bell name for the suitcase lunge', () => {
    expect(displayName(byId('suitcase-lunge'), 'double')).toBe('Farmer lunge')
  })

  it.each(['clean', 'snatch'] as const)(
    'offers vertical, swing and hang variants of the %s',
    (family) => {
      const variants = COMPLEX_MOVEMENTS.filter((m) => m.family === family)
      expect(variants.map((m) => m.name)).toEqual([
        `Vertical ${family}`,
        `Swing ${family}`,
        `Hang ${family}`,
      ])
    }
  )

  it('starts vertical variants from the ground and swing and hang variants from the hang', () => {
    COMPLEX_MOVEMENTS.filter((m) => m.family).forEach((m) => {
      expect(m.from).toBe(m.name.startsWith('Vertical') ? 'ground' : 'hang')
    })
  })

  it.each([
    'b-stance-squat',
    'bulgarian-split-squat',
    'reverse-lunge',
    'curtsy-lunge',
    'lateral-lunge',
    'goblet-squat',
    'b-stance-rdl',
    'b-stance-deadlift',
    'zercher-squat',
    'box-squat',
    'get-up-sit-up',
    'half-get-up',
    'low-windmill',
    'kneeling-windmill',
    'windmill-90-90',
  ])('includes %s', (id) => {
    expect(byId(id).id).toBe(id)
  })

  it('keeps goblet and lateral work to single-bell complexes', () => {
    expect(byId('goblet-squat').doublesCompatible).toBe(false)
    expect(byId('lateral-lunge').doublesCompatible).toBe(false)
  })

  it('no longer lists the dead variants', () => {
    expect(COMPLEX_MOVEMENTS.some((m) => /dead-(clean|snatch)/.test(m.id))).toBe(false)
  })

  it('refuses two variants of the same lift in one complex', () => {
    expect(
      isLegalSequence([byId('vertical-clean'), byId('swing-clean'), byId('strict-press')])
    ).toBe(false)
    expect(
      isLegalSequence([byId('vertical-clean'), byId('front-squat'), byId('strict-press')])
    ).toBe(true)
  })

  it('allows a clean and a snatch in the same complex', () => {
    expect(
      isLegalSequence([byId('vertical-clean'), byId('swing-snatch'), byId('overhead-squat')])
    ).toBe(true)
  })
})

describe('two-movement complexes', () => {
  it('are legal even when both movements finish at the same height', () => {
    expect(isLegalSequence([byId('vertical-clean'), byId('front-squat')])).toBe(true)
  })

  it('still keep ballistics to the first half', () => {
    expect(isLegalSequence([byId('deadlift'), byId('swing')])).toBe(false)
  })

  it('exist for both one and two bells', () => {
    expect(legalSequences('single', 2).length).toBeGreaterThan(0)
    expect(legalSequences('double', 2).length).toBeGreaterThan(0)
  })

  it('never carry more than one lift from the same family', () => {
    ;(['single', 'double'] as const).forEach((bells) =>
      [2, 3, 4, 5].forEach((length) =>
        legalSequences(bells, length).forEach((sequence) => {
          const families = sequence.map((m) => m.family).filter(Boolean)
          expect(new Set(families).size).toBe(families.length)
        })
      )
    )
  }, 60000)
})
