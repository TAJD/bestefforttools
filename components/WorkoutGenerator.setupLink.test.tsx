import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WorkoutGenerator from './WorkoutGenerator'
import type { GeneratedWorkout } from '@/types/workouts'

// Stub framer-motion → plain divs/uls/lis. Keeps jsdom out of measurement /
// keyframe code paths that don't matter for these assertions.
vi.mock('framer-motion', () => ({
  motion: new Proxy(
    {},
    {
      get:
        (_t, tag: string) =>
        ({ children, ...props }: Record<string, unknown> & { children?: React.ReactNode }) => {
          const Tag = tag as keyof JSX.IntrinsicElements
          return <Tag {...props}>{children}</Tag>
        },
    }
  ),
  useReducedMotion: () => true,
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

function setUrl(search: string) {
  window.history.replaceState({}, '', `/${search}`)
}

// jsdom 26 provides navigator.clipboard.writeText (no-op). Spy on it from
// each beforeEach so we can read what the component tried to copy.
let writeTextSpy: ReturnType<typeof vi.spyOn>
function installClipboardSpy() {
  if (!navigator.clipboard) {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async () => {} },
    })
  }
  writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
}

const fakeWorkout: GeneratedWorkout = {
  movements: [
    {
      exercise: {
        name: 'Goblet Squat',
        type: ['lower'],
        modality: 'reps',
        timePerStandardMeasure: 3,
        icon: 'dumbbell',
        equipment: 'Kettlebell',
      },
      units: 12,
    },
    {
      exercise: {
        name: 'Push Up',
        type: ['upper'],
        modality: 'reps',
        timePerStandardMeasure: 2,
        icon: 'dumbbell',
        equipment: 'Body weight',
      },
      units: 15,
    },
  ],
  rounds: 4,
  estimatedTime: 600,
}

describe('WorkoutGenerator — setup-link URL hydration', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    installClipboardSpy()
    setUrl('')
    // Each render starts with a fresh fetch mock that returns a successful workout.
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ...fakeWorkout, seed: 'abc123' }),
    }) as unknown as typeof fetch
  })

  afterEach(() => {
    setUrl('')
  })

  it('hydrates focus / type / targetTime from URL params on mount', async () => {
    setUrl('?f=upper&t=triplet&m=15&eq=gym')
    render(<WorkoutGenerator />)

    // Hero subtitle reflects hydrated prefs after the mount effect commits.
    await waitFor(() => {
      expect(screen.getByText(/Upper Body · Triplet \(3 movements\) · 15 min/)).toBeInTheDocument()
    })
  })

  it('expands a preset id (eq=bodyweight) into the equipment list', async () => {
    setUrl('?eq=bodyweight')
    const user = userEvent.setup()
    render(<WorkoutGenerator />)

    await user.click(screen.getByRole('button', { name: /customize workout/i }))
    await waitFor(() => {
      const bw = screen.getByRole('button', { name: 'Bodyweight', pressed: true })
      expect(bw).toBeInTheDocument()
    })
  })

  it('falls back to defaults when params are unrecognized', async () => {
    setUrl('?f=banana&t=tornado&m=999&eq=xx,yy')
    render(<WorkoutGenerator />)
    // Defaults: Total Body · Couplet · 5 min (DEFAULT_PREFS uses timeOptions[1])
    await waitFor(() => {
      expect(screen.getByText(/Total Body · Couplet \(2 movements\) · 5 min/)).toBeInTheDocument()
    })
  })

  it('omits the time suffix for 21-15-9 (encoder skips m=)', async () => {
    setUrl('?t=21-15-9&f=lower')
    render(<WorkoutGenerator />)
    await waitFor(() => {
      // Subtitle pattern for 21-15-9 has no minutes appended
      expect(screen.getByText(/Lower Body · 21-15-9 \(Descending reps\)$/)).toBeInTheDocument()
    })
  })

  it('hydrates EMOM mode + interval + total from URL (round-trip via Setup link)', async () => {
    // Radix SelectTrigger doesn't render selected text in jsdom, so verify
    // EMOM hydration by round-tripping through Copy Setup Link and asserting
    // the reproduced URL carries the same em/ei/et values.
    setUrl('?t=emom&em=alternating&ei=2&et=16&f=lower')
    const user = userEvent.setup()
    render(<WorkoutGenerator />)

    await user.click(screen.getByRole('button', { name: /customize workout/i }))
    const setupBtn = await screen.findByRole('button', {
      name: /copy settings(-only)? (share )?link/i,
    })
    await user.click(setupBtn)

    await waitFor(() => expect(writeTextSpy).toHaveBeenCalled())
    const url = writeTextSpy.mock.calls[0][0] as string
    const qs = new URL(url).searchParams
    expect(qs.get('t')).toBe('emom')
    expect(qs.get('em')).toBe('alternating')
    expect(qs.get('ei')).toBe('2')
    expect(qs.get('et')).toBe('16')
    expect(qs.get('f')).toBe('lower')
    // EMOM type omits m=
    expect(qs.get('m')).toBeNull()
  })

  it('full-output ?w= takes precedence over setup params', async () => {
    // Encode an output with focus=lower; setup params try to claim focus=upper.
    const payload = {
      type: 'couplet' as const,
      focus: 'lower' as const,
      targetTime: 25,
      workout: fakeWorkout,
    }
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    setUrl(`?w=${encoded}&f=upper&t=triplet`)
    render(<WorkoutGenerator />)

    await waitFor(() => {
      expect(screen.getByText(/Lower Body · Couplet/)).toBeInTheDocument()
    })
    expect(screen.queryByText(/Upper Body/)).not.toBeInTheDocument()
  })

  it('seed param coexists with setup params (inputs hydrated, seed queued)', async () => {
    setUrl('?seed=abc123&f=upper&t=triplet&m=10')
    render(<WorkoutGenerator />)
    await waitFor(() => {
      expect(screen.getByText(/Upper Body · Triplet \(3 movements\) · 10 min/)).toBeInTheDocument()
    })
  })

  it('produces a setup-link URL from the current default inputs (encode round-trip)', async () => {
    const user = userEvent.setup()
    render(<WorkoutGenerator />)

    await user.click(screen.getByRole('button', { name: /customize workout/i }))
    await user.click(screen.getByRole('button', { name: /advanced settings/i }))
    const setupBtn = await screen.findByRole('button', {
      name: /copy settings(-only)? (share )?link/i,
    })
    await user.click(setupBtn)

    await waitFor(() => expect(writeTextSpy).toHaveBeenCalledTimes(1))
    const url = writeTextSpy.mock.calls[0][0] as string
    const qs = new URL(url).searchParams
    // DEFAULT_PREFS: focus=total, type=couplet, targetTime=5, equipment=home preset
    expect(qs.get('f')).toBe('total')
    expect(qs.get('t')).toBe('couplet')
    expect(qs.get('m')).toBe('5')
    expect(qs.get('eq')).toBe('home')
    // EMOM fields shouldn't leak when type ≠ emom
    expect(qs.get('em')).toBeNull()
    expect(qs.get('ei')).toBeNull()
    expect(qs.get('et')).toBeNull()
    // The output payload (?w=) is not a setup link
    expect(qs.get('w')).toBeNull()
  })
})
