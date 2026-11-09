import { describe, it, expect } from 'vitest'
import { buildAthxShareSpec } from '@/lib/athxSharePayload'
import { shareSpecToText } from '@/lib/sharePayload'

const base = {
  strengthTotal: null,
  enduranceMetres: null,
  metconSeconds: null,
  metconCapped: false,
  division: 'individual' as const,
  gender: 'M' as const,
  buildLink: () => 'https://www.ironvolume.com/athx-benchmark-calculator?x=1',
}

describe('buildAthxShareSpec', () => {
  it('returns null until at least one zone is scored', () => {
    expect(buildAthxShareSpec(base)).toBeNull()
  })

  it('includes only the zones that were scored', () => {
    const spec = buildAthxShareSpec({ ...base, strengthTotal: 270, metconSeconds: 1325 })!
    expect(spec.card.rows).toEqual([
      { primary: '270.0 kg', secondary: 'Strength total' },
      { primary: '22:05', secondary: 'MetCon X' },
    ])
    expect(spec.card.eyebrow).toBe('Individual · Male')
    expect(shareSpecToText(spec)).toContain('• 22:05 MetCon X')
  })

  it('labels a capped MetCon and formats endurance in km', () => {
    const spec = buildAthxShareSpec({
      ...base,
      division: 'pro',
      gender: 'F',
      enduranceMetres: 5432,
      metconSeconds: 1500,
      metconCapped: true,
    })!
    expect(spec.card.rows[0]).toEqual({ primary: '5.43 km', secondary: 'Endurance' })
    expect(spec.card.rows[1].secondary).toBe('MetCon X (capped)')
    expect(spec.fileStem).toBe('ironvolume-athx-pro')
    expect(spec.buildLink()).toContain('athx-benchmark-calculator')
  })
})
