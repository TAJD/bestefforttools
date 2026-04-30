import { describe, it, expect } from 'vitest'
import { encodeSetup, decodeSetup, hasSetupParams, type SetupInputs } from './setupLink'

const baseInputs: SetupInputs = {
  focus: 'total',
  type: 'couplet',
  targetTime: 20,
  equipment: ['Body weight', 'Dumbbell', 'Kettlebell', 'Bands', 'Roller', 'Medicine ball'],
  emomMode: 'single',
  emomInterval: 1,
  emomTotal: 10,
}

describe('encodeSetup / decodeSetup', () => {
  it('round-trips a couplet config with a preset-matched equipment list', () => {
    const qs = encodeSetup(baseInputs)
    const decoded = decodeSetup(new URLSearchParams(qs))
    expect(decoded.focus).toBe('total')
    expect(decoded.type).toBe('couplet')
    expect(decoded.targetTime).toBe(20)
    // 'home' preset matches the baseInputs.equipment list
    expect(qs).toContain('eq=home')
    expect(decoded.equipment?.sort()).toEqual([...baseInputs.equipment].sort())
  })

  it('encodes a custom equipment list as short codes when no preset matches', () => {
    const qs = encodeSetup({ ...baseInputs, equipment: ['Dumbbell', 'Kettlebell'] })
    expect(qs).toContain('eq=db%2Ckb')
    const decoded = decodeSetup(new URLSearchParams(qs))
    expect(decoded.equipment).toEqual(['Dumbbell', 'Kettlebell'])
  })

  it('omits targetTime for fixed-rep types (21-15-9, emom)', () => {
    const qs = encodeSetup({ ...baseInputs, type: '21-15-9' })
    expect(qs).not.toContain('m=')
  })

  it('includes EMOM params only when type=emom', () => {
    const couplet = encodeSetup(baseInputs)
    expect(couplet).not.toContain('em=')
    expect(couplet).not.toContain('ei=')
    expect(couplet).not.toContain('et=')

    const emom = encodeSetup({
      ...baseInputs,
      type: 'emom',
      emomMode: 'alternating',
      emomInterval: 2,
      emomTotal: 16,
    })
    const decoded = decodeSetup(new URLSearchParams(emom))
    expect(decoded.type).toBe('emom')
    expect(decoded.emomMode).toBe('alternating')
    expect(decoded.emomInterval).toBe(2)
    expect(decoded.emomTotal).toBe(16)
  })

  it('drops unknown focus/type/emomMode silently', () => {
    const decoded = decodeSetup(new URLSearchParams('f=banana&t=tornado&em=mystery'))
    expect(decoded.focus).toBeUndefined()
    expect(decoded.type).toBeUndefined()
    expect(decoded.emomMode).toBeUndefined()
  })

  it('drops out-of-range numbers silently', () => {
    const decoded = decodeSetup(new URLSearchParams('m=-5&ei=99&et=0'))
    expect(decoded.targetTime).toBeUndefined()
    expect(decoded.emomInterval).toBeUndefined()
    expect(decoded.emomTotal).toBeUndefined()
  })

  it('skips unknown equipment codes but keeps recognized ones', () => {
    const decoded = decodeSetup(new URLSearchParams('eq=db,xx,kb'))
    expect(decoded.equipment).toEqual(['Dumbbell', 'Kettlebell'])
  })

  it('returns no equipment when all codes are invalid', () => {
    const decoded = decodeSetup(new URLSearchParams('eq=xx,yy'))
    expect(decoded.equipment).toBeUndefined()
  })

  it('expands a preset id into the full equipment list', () => {
    const decoded = decodeSetup(new URLSearchParams('eq=bodyweight'))
    expect(decoded.equipment).toEqual(['Body weight'])
  })

  it('hasSetupParams detects any recognized key', () => {
    expect(hasSetupParams(new URLSearchParams('f=total'))).toBe(true)
    expect(hasSetupParams(new URLSearchParams('seed=abc123'))).toBe(false)
    expect(hasSetupParams(new URLSearchParams(''))).toBe(false)
  })

  // Exhaustive round-trip across the discrete input space. Catches encoding
  // drift and any accidental loss when type-conditional fields are added.
  it('round-trips every focus × type × emomMode combination losslessly', () => {
    const focuses: SetupInputs['focus'][] = ['total', 'upper', 'lower']
    const types: SetupInputs['type'][] = ['couplet', 'triplet', 'totalreps', '21-15-9', 'emom']
    const emomModes: SetupInputs['emomMode'][] = ['single', 'alternating', 'combo']
    const equipmentSets: SetupInputs['equipment'][] = [
      ['Body weight'],
      ['Body weight', 'Bands'],
      ['Dumbbell', 'Kettlebell', 'Barbell'],
      ['Body weight', 'Dumbbell', 'Kettlebell', 'Bands', 'Roller', 'Medicine ball'], // home preset
    ]
    for (const focus of focuses) {
      for (const type of types) {
        for (const emomMode of emomModes) {
          for (const equipment of equipmentSets) {
            const inputs: SetupInputs = {
              focus,
              type,
              targetTime: 20,
              equipment,
              emomMode,
              emomInterval: 2,
              emomTotal: 16,
            }
            const decoded = decodeSetup(new URLSearchParams(encodeSetup(inputs)))
            expect(decoded.focus).toBe(focus)
            expect(decoded.type).toBe(type)
            expect(decoded.equipment?.sort()).toEqual([...equipment].sort())
            // targetTime is intentionally omitted for fixed-rep types
            if (type === '21-15-9' || type === 'emom') {
              expect(decoded.targetTime).toBeUndefined()
            } else {
              expect(decoded.targetTime).toBe(20)
            }
            // EMOM-only fields are intentionally omitted for non-emom types
            if (type === 'emom') {
              expect(decoded.emomMode).toBe(emomMode)
              expect(decoded.emomInterval).toBe(2)
              expect(decoded.emomTotal).toBe(16)
            } else {
              expect(decoded.emomMode).toBeUndefined()
              expect(decoded.emomInterval).toBeUndefined()
              expect(decoded.emomTotal).toBeUndefined()
            }
          }
        }
      }
    }
  })
})
