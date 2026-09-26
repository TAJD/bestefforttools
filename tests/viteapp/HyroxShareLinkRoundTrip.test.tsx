import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import type { ReactElement } from 'react'
import { HyroxWorkoutGenerator } from '@/viteapp/pages/HyroxWorkoutGenerator'
import { HyroxWodModal } from '@/components/HyroxWodModal'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { HyroxTransitionModal } from '@/components/HyroxTransitionModal'
import { encodeWodSetup } from '@/lib/hyroxWodSetupLink'
import { encodeGenericSetup } from '@/lib/hyroxGenericShareLink'
import { encodeTransitionSetup } from '@/lib/hyroxTransitionShareLink'
import { getDailyHyroxWod } from '@/lib/dailyHyroxWod'

const FIXTURE = getDailyHyroxWod('2026-09-04')

vi.mock('@/lib/dailyWodArchive', () => ({
  getDailyWodByDate: (date: string) =>
    date === '2026-09-04' ? { ...FIXTURE, generatedAt: '2026-09-04T00:05:00Z' } : undefined,
  listDailyWodDates: () => ['2026-09-04'],
}))

const noop = () => {}

async function dialogText(): Promise<string> {
  const dialog = await screen.findByRole('dialog')
  await waitFor(() => expect(dialog.textContent).toMatch(/\d/))
  return dialog.textContent ?? ''
}

async function viaShareLink(query: string): Promise<string> {
  window.history.replaceState(null, '', `/hyrox-workout-generator?${query}`)
  render(<HyroxWorkoutGenerator />)
  const text = await dialogText()
  cleanup()
  window.history.replaceState(null, '', '/hyrox-workout-generator')
  return text
}

async function direct(el: ReactElement): Promise<string> {
  render(el)
  const text = await dialogText()
  cleanup()
  return text
}

describe('IV-332: HYROX share links restore setup and seed', () => {
  afterEach(() => {
    cleanup()
    window.history.replaceState(null, '', '/')
  })

  it('WOD link renders the sharer’s workout', async () => {
    const setup = {
      format: 'intervals' as const,
      exerciseIds: [5, 6, 7],
      workSeconds: 90,
      restSeconds: 30,
      totalRounds: 5,
      seed: 'abc123',
    }
    const shared = await viaShareLink(encodeWodSetup(setup))
    const expected = await direct(
      <HyroxWodModal
        isOpen
        onClose={noop}
        initialFormat={setup.format}
        initialExerciseIds={setup.exerciseIds}
        initialWorkSeconds={setup.workSeconds}
        initialRestSeconds={setup.restSeconds}
        initialTotalRounds={setup.totalRounds}
        initialSeed={setup.seed}
      />
    )
    expect(shared).toBe(expected)
    expect(shared).not.toMatch(/AMRAP · 12 min/)
  })

  it('generic link renders the sharer’s workout', async () => {
    const setup = {
      timeBoxValue: 20,
      exerciseCount: 3,
      selectedExerciseIds: [1, 4, 6],
      includeRunning: false,
      seed: 'abc123',
    }
    const shared = await viaShareLink(encodeGenericSetup(setup))
    const expected = await direct(
      <HyroxGenericModal
        isOpen
        onClose={noop}
        initialTimeBoxValue={setup.timeBoxValue}
        initialExerciseCount={setup.exerciseCount}
        initialSelectedExerciseIds={setup.selectedExerciseIds}
        initialIncludeRunning={setup.includeRunning}
        initialSeed={setup.seed}
      />
    )
    expect(shared).toBe(expected)
  })

  it('transition link renders the sharer’s workout', async () => {
    const setup = {
      exerciseId: 3,
      timeBoxValue: 25,
      percentageRaceDistance: 50,
      includeRunning: true,
      seed: 'abc123',
    }
    const shared = await viaShareLink(encodeTransitionSetup(setup))
    const expected = await direct(
      <HyroxTransitionModal
        isOpen
        onClose={noop}
        initialExerciseId={setup.exerciseId}
        initialTimeBoxValue={setup.timeBoxValue}
        initialPercentageRaceDistance={setup.percentageRaceDistance}
        initialIncludeRunning={setup.includeRunning}
        initialSeed={setup.seed}
      />
    )
    expect(shared).toBe(expected)
  })
})
