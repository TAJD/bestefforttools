'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { strengthTotal, enduranceDistance, metconTime } from '@/lib/athx/scoring'
import type { StrengthBreakdown, MetconResult } from '@/lib/athx/scoring'
import {
  encodeAthxState,
  decodeAthxState,
  hasAthxStateParams,
  DEFAULT_INPUTS,
} from '@/lib/athx/urlState'
import type { AthleteInputs } from '@/lib/athx/types'
import { DivisionToggle } from './components/DivisionToggle'
import { StrengthInputs } from './components/StrengthInputs'
import { EnduranceInputs } from './components/EnduranceInputs'
import { MetconInputs } from './components/MetconInputs'
import { ResultPanel } from './components/ResultPanel'
import { ProfileRadar } from './components/ProfileRadar'
import { PlacingPanel } from './components/PlacingPanel'
import { ShareBar } from './components/ShareBar'

interface ComputedScores {
  strength: StrengthBreakdown | null
  enduranceMetres: number | null
  metcon: MetconResult | null
}

function computeScores(inputs: AthleteInputs): ComputedScores {
  const hasStrength =
    inputs.lifts.press1RM > 0 || inputs.lifts.squat.value > 0 || inputs.lifts.deadlift.value > 0
  const hasEndurance = inputs.endurance.runPaceSecPerKm > 0 && inputs.endurance.rowPaceSecPer500 > 0

  const strength = hasStrength ? strengthTotal(inputs.lifts) : null
  const enduranceMetres = hasEndurance ? enduranceDistance(inputs.endurance, inputs.division) : null

  let metcon: MetconResult | null = null
  if (inputs.metcon.mode === 'splits') {
    const s = inputs.metcon.splits
    const stationTimes = [
      s.ski1Sec,
      s.gtohSec,
      s.sandbagSec,
      s.boxSec,
      s.lungeSec,
      s.burpeeSec,
      s.ski2Sec,
    ]
    const total = stationTimes.reduce((a, b) => a + b, 0) + 6 * 6
    metcon =
      total > 1500 ? { seconds: 1500, capped: true } : { seconds: Math.round(total), capped: false }
  } else {
    const r = inputs.metcon.rates
    if (r.skiCalPerMin > 0 && r.gtohRepsPerMin > 0 && r.boxRepsPerMin > 0) {
      metcon = metconTime(r, inputs.division, inputs.gender)
    }
  }

  return { strength, enduranceMetres, metcon }
}

export function AthxCalculator() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [inputs, setInputs] = useState<AthleteInputs>(() => {
    const params = new URLSearchParams(searchParams?.toString() ?? '')
    if (hasAthxStateParams(params)) return decodeAthxState(params)
    return DEFAULT_INPUTS
  })
  const [showMetcon, setShowMetcon] = useState(false)
  const dirtyRef = useRef(false)

  const updateInputs = useCallback((updater: (prev: AthleteInputs) => AthleteInputs) => {
    dirtyRef.current = true
    setInputs(updater)
  }, [])

  const scores = useMemo(() => computeScores(inputs), [inputs])

  // Debounce URL writes — don't thrash the URL on every keystroke
  useEffect(() => {
    if (!dirtyRef.current) return
    const id = setTimeout(() => {
      const qs = encodeAthxState(inputs)
      router.replace(`?${qs}`, { scroll: false })
    }, 400)
    return () => clearTimeout(id)
  }, [inputs, router])

  const buildLink = useCallback(() => {
    const qs = encodeAthxState(inputs)
    return `${window.location.origin}/athx-benchmark-calculator?${qs}`
  }, [inputs])

  const hasAnyScore =
    scores.strength != null || scores.enduranceMetres != null || scores.metcon != null

  return (
    <div className="space-y-8">
      {/* Division + Gender */}
      <DivisionToggle
        division={inputs.division}
        gender={inputs.gender}
        onDivisionChange={(d) => updateInputs((prev) => ({ ...prev, division: d }))}
        onGenderChange={(g) => updateInputs((prev) => ({ ...prev, gender: g }))}
      />

      {/* Input sections */}
      <div className="space-y-8 divide-y divide-ink/10 dark:divide-bone/10">
        <StrengthInputs
          lifts={inputs.lifts}
          onChange={(lifts) => updateInputs((prev) => ({ ...prev, lifts }))}
        />

        <div className="pt-6">
          <EnduranceInputs
            endurance={inputs.endurance}
            onChange={(endurance) => updateInputs((prev) => ({ ...prev, endurance }))}
          />
        </div>

        <div className="pt-6">
          <button
            type="button"
            onClick={() => setShowMetcon((v) => !v)}
            aria-expanded={showMetcon}
            aria-controls="metcon-section"
            className="flex items-center gap-2 text-sm font-medium text-fg hover:underline dark:text-bone"
          >
            <span aria-hidden="true">{showMetcon ? '▾' : '▸'}</span>
            Add MetCon scores (optional — refines your estimate)
          </button>
          {showMetcon && (
            <div id="metcon-section" className="mt-4">
              <MetconInputs
                metcon={inputs.metcon}
                onChange={(metcon) => updateInputs((prev) => ({ ...prev, metcon }))}
              />
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <ResultPanel
        strength={scores.strength}
        enduranceMetres={scores.enduranceMetres}
        metcon={scores.metcon}
        division={inputs.division}
        gender={inputs.gender}
      />

      {/* Tier B empty states */}
      <div className="space-y-4">
        <ProfileRadar />
        <PlacingPanel />
      </div>

      {/* Share */}
      {hasAnyScore && (
        <div className="space-y-1">
          <ShareBar buildLink={buildLink} />
        </div>
      )}
    </div>
  )
}
