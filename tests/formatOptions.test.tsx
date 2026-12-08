import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { WorkoutCompleteCard, formatElapsed } from '@/components/WorkoutCompleteCard'
import { PROMPT_MIN_HEIGHT } from '@/components/feedbackStyles'
import { formatOptionLabel } from '@/lib/formatOptions'
import { rngFromSeed } from '@/lib/seededRng'
import { decodeSetup, encodeSetup, type SetupInputs } from '@/lib/setupLink'
import { sanitizeGeneratorPrefs } from '@/lib/userPrefs'
import { generateWorkout } from '@/lib/workoutGenerator'
import { hydrateFromUrl } from '@/lib/workoutGeneratorUrlHydration'
import type { FormatOptions, WorkoutGenConfig, WorkoutType } from '@/types/workouts'
import { openAdvancedSettings, openCustomize } from './workoutGeneratorHarness'

const SEEDS = Array.from({ length: 20 }, (_, i) => `opt${i}`)

const config = (
  type: WorkoutType,
  formatOptions: FormatOptions,
  seed: string
): WorkoutGenConfig => ({
  focus: 'total',
  type,
  targetTime: 12 * 60,
  availableEquipment: ['Body weight', 'Dumbbell', 'Kettlebell'],
  formatOptions,
  rng: rngFromSeed(seed),
})

const setup: SetupInputs = {
  focus: 'total',
  type: 'ladder',
  targetTime: 12,
  equipment: ['Body weight'],
  emomMode: 'single',
  emomInterval: 1,
  emomTotal: 10,
}

describe('format options in the generator', () => {
  it('builds the ladder shape the athlete chose', () => {
    for (const seed of SEEDS) {
      const rungsFor = (ladderShape: FormatOptions['ladderShape']) => {
        const w = generateWorkout(config('ladder', { ladderShape }, seed))
        return w.scheme?.kind === 'ladder' ? w.scheme.rungs : []
      }
      const up = rungsFor('up')
      const down = rungsFor('down')
      const pyramid = rungsFor('pyramid')
      expect(up).toEqual([...up].sort((a, b) => a - b))
      expect(down).toEqual([...down].sort((a, b) => b - a))
      expect(pyramid[0]).toBe(pyramid[pyramid.length - 1])
      expect(Math.max(...pyramid)).toBe(pyramid[(pyramid.length - 1) / 2])
    }
  })

  it('uses the chosen death-by increment and every-X interval', () => {
    for (const seed of SEEDS) {
      const deathBy = generateWorkout(config('deathby', { deathByIncrement: 3 }, seed))
      expect(deathBy.scheme).toEqual({ kind: 'deathby', increment: 3 })
      expect(deathBy.movements[0].units).toBe(3)

      const everyX = generateWorkout(config('everyx', { everyXMinutes: 4 }, seed))
      expect(everyX.scheme).toEqual({ kind: 'everyx', intervalSeconds: 240 })
      expect(everyX.rounds).toBe(3)
      expect(everyX.estimatedTime).toBe(720)
    }
  })

  it('leaves workouts unchanged when nothing is chosen', () => {
    for (const type of ['ladder', 'deathby', 'everyx'] as const) {
      const { formatOptions: _unused, ...bare } = config(type, {}, 'same01')
      void _unused
      expect(generateWorkout(config(type, {}, 'same01'))).toEqual(
        generateWorkout({ ...bare, rng: rngFromSeed('same01') })
      )
    }
  })
})

describe('format options in links and saved settings', () => {
  it('round-trips each option through the setup link for its own type only', () => {
    const all: FormatOptions = { ladderShape: 'pyramid', deathByIncrement: 2, everyXMinutes: 3 }
    const decode = (type: WorkoutType) =>
      decodeSetup(new URLSearchParams(encodeSetup({ ...setup, type, formatOptions: all })))
        .formatOptions
    expect(decode('ladder')).toEqual({ ladderShape: 'pyramid' })
    expect(decode('deathby')).toEqual({ deathByIncrement: 2 })
    expect(decode('everyx')).toEqual({ everyXMinutes: 3 })
    expect(decode('couplet')).toEqual({})
  })

  it('drops out-of-range values from a link', () => {
    expect(
      decodeSetup(new URLSearchParams('t=ladder&ls=sideways&di=9&xi=1')).formatOptions
    ).toEqual({})
  })

  it('resets saved options when a link carries none, so the shared workout replays', () => {
    const patch = hydrateFromUrl(new URLSearchParams(encodeSetup(setup))).setupPatch
    expect(patch.formatOptions).toEqual({})
  })

  it('sanitises stored options', () => {
    const defaults = { ...setup, formatOptions: {} }
    const stored = {
      formatOptions: { ladderShape: 'down', deathByIncrement: 40, everyXMinutes: 5 },
    }
    expect(sanitizeGeneratorPrefs(stored, defaults).formatOptions).toEqual({
      ladderShape: 'down',
      everyXMinutes: 5,
    })
    expect(sanitizeGeneratorPrefs({}, defaults).formatOptions).toEqual({})
  })

  it('labels only the option that applies to the current type', () => {
    const all: FormatOptions = { ladderShape: 'up', deathByIncrement: 2, everyXMinutes: 3 }
    expect(formatOptionLabel('ladder', all)).toBe('Ladder: climb')
    expect(formatOptionLabel('deathby', all)).toBe('Death by: +2 each minute')
    expect(formatOptionLabel('everyx', all)).toBe('Every 3 min')
    expect(formatOptionLabel('couplet', all)).toBeNull()
  })
})

describe('format controls in the customise drawer', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('shows the nine types as one radio group in two labelled rows', async () => {
    render(<WorkoutGenerator />)
    await openCustomize()
    const group = screen.getByRole('group', { name: 'Type' })
    expect(within(group).getAllByRole('radio')).toHaveLength(9)
    const forTime = within(group).getByText('For time').parentElement!
    const onTheClock = within(group).getByText('On the clock').parentElement!
    expect(within(forTime).getAllByRole('radio')).toHaveLength(6)
    expect(
      within(onTheClock)
        .getAllByRole('radio')
        .map((radio) => radio.parentElement?.textContent)
    ).toEqual(['EMOM', 'Death by', 'Every X'])
  })

  it('offers a ladder shape, shows it as an active setting, and resets it', async () => {
    render(<WorkoutGenerator />)
    await openAdvancedSettings()
    expect(screen.queryByRole('group', { name: 'Ladder shape' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: 'Ladder' }))
    fireEvent.click(await screen.findByRole('radio', { name: 'Pyramid' }))

    expect(screen.getByRole('radio', { name: 'Pyramid' })).toBeChecked()
    expect(
      within(screen.getByLabelText('Active custom settings')).getByText('Ladder: pyramid')
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: 'Auto' }))
    expect(screen.queryByLabelText('Active custom settings')).not.toBeInTheDocument()
  })

  it('swaps the option with the type', async () => {
    render(<WorkoutGenerator />)
    await openAdvancedSettings()
    fireEvent.click(screen.getByRole('radio', { name: 'Death by' }))
    expect(await screen.findByRole('group', { name: 'Reps added each minute' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Every X' }))
    expect(await screen.findByRole('group', { name: 'Start a round every' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Reps added each minute' })).not.toBeInTheDocument()
  })
})

describe('WorkoutCompleteCard', () => {
  it('announces the stats', () => {
    render(
      <WorkoutCompleteCard
        stats={[
          ['Time', formatElapsed(605)],
          ['Steps', '12'],
        ]}
      >
        Nice work.
      </WorkoutCompleteCard>
    )
    const card = screen.getByRole('status')
    expect(within(card).getByText('Workout complete')).toBeInTheDocument()
    expect(within(card).getByText('10:05')).toBeInTheDocument()
    expect(within(card).getByText('12')).toBeInTheDocument()
  })

  describe('difficulty prompt', () => {
    const difficulty = { generatorId: 'gen-card', seed: 'card-seed' }
    const stats: [string, string][] = [['Time', '1:00']]

    beforeEach(() => {
      vi.stubEnv(
        'NEXT_PUBLIC_FEEDBACK_ENDPOINT',
        'https://projektor.example.com/api/feedback/submit'
      )
      vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
    })
    afterEach(() => {
      vi.unstubAllEnvs()
      vi.mocked(window.localStorage.getItem).mockReset()
      vi.mocked(window.localStorage.setItem).mockReset()
    })

    it('keeps the prompt out of the status region and holds its space while loading', async () => {
      render(
        <WorkoutCompleteCard stats={stats} difficulty={difficulty}>
          Nice.
        </WorkoutCompleteCard>
      )
      const status = screen.getByRole('status')
      expect(within(status).queryByText('How was the difficulty?')).not.toBeInTheDocument()
      expect(await screen.findByText('How was the difficulty?')).toBeInTheDocument()
      expect(status).not.toContainElement(screen.getByText('How was the difficulty?'))
    })

    it('renders a placeholder before the chunk resolves', () => {
      const { container } = render(<WorkoutCompleteCard stats={stats} difficulty={difficulty} />)
      expect(container.querySelector('.border-t-2 > div')).not.toBeNull()
    })

    it('renders no prompt or divider without the prop', () => {
      const { container } = render(<WorkoutCompleteCard stats={stats} />)
      expect(container.querySelector('.border-t-2')).toBeNull()
    })

    it('renders no prompt or divider when feedback is disabled', () => {
      vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', '')
      const { container } = render(<WorkoutCompleteCard stats={stats} difficulty={difficulty} />)
      expect(container.querySelector('.border-t-2')).toBeNull()
    })

    it('renders no divider when the prompt is not eligible', () => {
      vi.mocked(window.localStorage.getItem).mockReturnValue(
        JSON.stringify({
          difficulty: { seeds: [], dismissals: 0, pausedUntil: Date.now() + 1e6, lastShown: 1 },
        })
      )
      const { container } = render(<WorkoutCompleteCard stats={stats} difficulty={difficulty} />)
      expect(container.querySelector('.border-t-2')).toBeNull()
    })

    it('shows the fallback hint only when the prompt is not shown', async () => {
      vi.mocked(window.localStorage.getItem).mockReturnValue(
        JSON.stringify({
          difficulty: { seeds: [], dismissals: 0, pausedUntil: Date.now() + 1e6, lastShown: 1 },
        })
      )
      const first = render(
        <WorkoutCompleteCard stats={stats} difficulty={difficulty} hint="Log it below.">
          Nice.
        </WorkoutCompleteCard>
      )
      expect(screen.getByText(/Log it below\./)).toBeInTheDocument()
      first.unmount()
      vi.mocked(window.localStorage.getItem).mockReset()
      render(
        <WorkoutCompleteCard stats={stats} difficulty={difficulty} hint="Log it below.">
          Nice.
        </WorkoutCompleteCard>
      )
      expect(screen.queryByText(/Log it below\./)).not.toBeInTheDocument()
    })

    it('placeholder reserves the same height as the prompt root', async () => {
      const { container } = render(<WorkoutCompleteCard stats={stats} difficulty={difficulty} />)
      const placeholder = container.querySelector('.border-t-2 > div')
      expect(placeholder).toHaveClass(PROMPT_MIN_HEIGHT)
      await screen.findByText('How was the difficulty?')
      expect(container.querySelector('.border-t-2 > div')).toHaveClass(PROMPT_MIN_HEIGHT)
    })

    it('prompts an unseeded completion once, without storing a seed', async () => {
      const unseeded = { generatorId: 'gen-card', seed: null }
      const { rerender } = render(<WorkoutCompleteCard stats={stats} difficulty={unseeded} />)
      expect(await screen.findByText('How was the difficulty?')).toBeInTheDocument()
      rerender(<WorkoutCompleteCard stats={stats} difficulty={unseeded} />)
      expect(screen.getByText('How was the difficulty?')).toBeInTheDocument()
      const calls = vi.mocked(window.localStorage.setItem).mock.calls
      expect(JSON.parse(calls[calls.length - 1][1]).difficulty.seeds).toEqual([])
    })
  })
})
