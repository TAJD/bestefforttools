import { describe, it, expect } from 'vitest'
import { COMPLEX_MOVEMENTS, MOVEMENT_GROUPS, displayName, tagsFor } from './movements'
import { isLegalSequence } from './solver'
import { legalSequences, vocabularyFor } from './space'
import type { ComplexMovement } from '@/types/kettlebellComplex'

const byId = (id: string): ComplexMovement => {
  const movement = COMPLEX_MOVEMENTS.find((m) => m.id === id)
  if (!movement) throw new Error(`no such movement: ${id}`)
  return movement
}

describe('movement vocabulary', () => {
  it('includes no carries or holds', () => {
    expect(COMPLEX_MOVEMENTS.some((m) => /carry|hold|walk/.test(m.id))).toBe(false)
  })

  it('uses a double suitcase lunge as the two-bell name for the suitcase lunge', () => {
    expect(displayName(byId('suitcase-lunge'), 'double')).toBe('Double suitcase lunge')
  })

  it.each(['Clean', 'Snatch'] as const)(
    'offers dead, swing and hang variants of the %s',
    (group) => {
      const variants = COMPLEX_MOVEMENTS.filter((m) => m.group === group)
      const lower = group.toLowerCase()
      expect(variants.map((m) => m.name)).toEqual([
        `Dead ${lower}`,
        `Swing ${lower}`,
        `Hang ${lower}`,
      ])
    }
  )

  it('starts dead variants from the ground and swing and hang variants from the hang', () => {
    COMPLEX_MOVEMENTS.filter((m) => m.group === 'Clean' || m.group === 'Snatch').forEach((m) => {
      expect(m.from).toBe(m.name.startsWith('Dead') ? 'ground' : 'hang')
    })
  })

  it.each(['single', 'double'] as const)(
    'gives every group exactly one figurehead per starting position for %s bells',
    (bells) => {
      const vocabulary = vocabularyFor(bells)
      MOVEMENT_GROUPS.forEach((group) => {
        const heads = vocabulary.filter((m) => m.group === group && m.figurehead)
        if (vocabulary.some((m) => m.group === group))
          expect(heads.length, group).toBeGreaterThan(0)
        const starts = heads.map((m) => m.from)
        expect(new Set(starts).size, group).toBe(starts.length)
      })
    }
  )

  it('lets main-lifts complexes clean or snatch straight from the floor', () => {
    const fromFloor = COMPLEX_MOVEMENTS.filter((m) => m.figurehead && m.from === 'ground')
    expect(fromFloor.map((m) => m.group).sort()).toEqual([
      'Clean',
      'Deadlift',
      'Hip thrust',
      'Snatch',
    ])
  })

  it('shows the group name instead of the variant name when variations are off', () => {
    expect(displayName(byId('hang-clean'), 'single', false)).toBe('Clean')
    expect(displayName(byId('suitcase-lunge'), 'double', false)).toBe('Lunge')
    expect(displayName(byId('hang-clean'), 'single')).toBe('Hang clean')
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
    'anyhow-windmill',
    'double-windmill',
    'get-up-lunge',
    'get-up-squat',
    'palm-assisted-squat',
    'split-squat',
    'cossack-squat',
    'goblet-single-leg-box-squat',
    'single-leg-abductor-box-squat',
    'goblet-squat-curl',
    'goblet-squat-heartbeat',
    'somersault-squat',
    'hip-thrust',
  ])('includes %s', (id) => {
    expect(byId(id).id).toBe(id)
  })

  it('keeps goblet and lateral work to single-bell complexes', () => {
    expect(byId('goblet-squat').doublesCompatible).toBe(false)
    expect(byId('lateral-lunge').doublesCompatible).toBe(false)
  })

  it('offers the double windmill to double-bell complexes only', () => {
    expect(vocabularyFor('double').some((m) => m.id === 'double-windmill')).toBe(true)
    expect(vocabularyFor('single').some((m) => m.id === 'double-windmill')).toBe(false)
  })

  it('tags windmills and get-up stages as core work', () => {
    ;['windmill', 'get-up-sit-up', 'half-get-up', 'get-up-lunge'].forEach((id) =>
      expect(tagsFor(byId(id))).toContain('core')
    )
    expect(tagsFor(byId('front-squat'))).not.toContain('core')
  })

  it('gives every B-stance movement a kickstand cue', () => {
    COMPLEX_MOVEMENTS.filter((m) => m.id.startsWith('b-stance')).forEach((m) =>
      expect(m.cue).toMatch(/Back foot/)
    )
  })

  it('no longer lists the vertical variants', () => {
    expect(COMPLEX_MOVEMENTS.some((m) => /vertical/i.test(m.id + m.name))).toBe(false)
  })

  it('refuses two variants of the same lift in one complex', () => {
    expect(isLegalSequence([byId('dead-clean'), byId('swing-clean'), byId('strict-press')])).toBe(
      false
    )
    expect(isLegalSequence([byId('dead-clean'), byId('front-squat'), byId('strict-press')])).toBe(
      true
    )
  })

  it('allows a clean and a snatch in the same complex', () => {
    expect(
      isLegalSequence([byId('dead-clean'), byId('swing-snatch'), byId('overhead-squat')])
    ).toBe(true)
  })
})

describe('two-movement complexes', () => {
  it('are legal even when both movements finish at the same height', () => {
    expect(isLegalSequence([byId('dead-clean'), byId('front-squat')])).toBe(true)
  })

  it('still keep ballistics to the first half', () => {
    expect(isLegalSequence([byId('deadlift'), byId('swing')])).toBe(false)
  })

  it('exist for both one and two bells', () => {
    expect(legalSequences('single', 2).length).toBeGreaterThan(0)
    expect(legalSequences('double', 2).length).toBeGreaterThan(0)
  })

  it('never carry more than one movement from the same group', () => {
    ;(['single', 'double'] as const).forEach((bells) =>
      [2, 3, 4, 5].forEach((length) =>
        legalSequences(bells, length)
          .filter((_, i) => i % 53 === 0)
          .forEach((sequence) => {
            const groups = sequence.map((m) => m.group)
            expect(new Set(groups).size).toBe(groups.length)
          })
      )
    )
  })
})

describe('somersault squat cue (IV-413)', () => {
  it('describes a standing squat, not a floor roll', () => {
    const cue = byId('somersault-squat').cue ?? ''
    expect(cue).toMatch(/between the thighs/)
    expect(cue).toMatch(/Stay on your feet/)
    expect(cue).not.toMatch(/\broll/i)
  })
})
