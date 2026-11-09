import { describe, it, expect, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { KettlebellComplexGenerator } from '@/components/KettlebellComplexGenerator'
import { VOCAB_VERSION } from '@/lib/kettlebellComplex/movements'
import { decodeComplexSetup } from '@/lib/kettlebellComplex/shareLink'
import { generateComplex } from '@/lib/kettlebellComplex/solver'
import { rngFromSeed } from '@/lib/seededRng'

const axeOptions = { rules: { 'color-contrast': { enabled: false } } }

const renderGenerator = (
  props: Partial<React.ComponentProps<typeof KettlebellComplexGenerator>> = {}
) => render(<KettlebellComplexGenerator initialSeed="abc123" {...props} />)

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

describe('KettlebellComplexGenerator', () => {
  it('renders a complex on first paint rather than an empty tool', () => {
    renderGenerator()
    const sequence = screen.getByRole('list', { name: /the sequence/i })
    expect(within(sequence).getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
  })

  it('renders the same complex for the same seed', () => {
    const { unmount } = renderGenerator()
    const first = screen.getByRole('heading', { level: 2, name: /^The / }).textContent
    unmount()
    renderGenerator()
    expect(screen.getByRole('heading', { level: 2, name: /^The / }).textContent).toBe(first)
  })

  it('names every lowering rather than leaving an undocumented bell drop', () => {
    const setup = {
      bells: 'single' as const,
      length: 4 as const,
      baseReps: 5,
      repScheme: 'descending' as const,
    }
    const seed = ['abc123', 'seed01', 'seed02', 'seed03', 'seed04', 'seed05'].find((candidate) =>
      generateComplex({ ...setup, rng: rngFromSeed(candidate) }).steps.some(
        (step) => step.descendTo !== null
      )
    )
    expect(seed).toBeDefined()

    const complex = generateComplex({ ...setup, rng: rngFromSeed(seed!) })
    renderGenerator({ initialSeed: seed, initialSetup: setup })

    const sequence = screen.getByRole('list', { name: /the sequence/i })
    complex.steps.forEach((step) => {
      if (step.descendTo) {
        expect(
          within(sequence).getAllByText(new RegExp(`lower to ${step.descendTo}`, 'i')).length
        ).toBeGreaterThan(0)
      }
    })
    const lowerings = complex.steps.filter((step) => step.descendTo !== null).length
    expect(within(sequence).getAllByText(/^lower to /i)).toHaveLength(lowerings)
  })

  it('warns when a shared link predates the current movement list', async () => {
    renderGenerator({ initialSeed: 'abc123', initialSetup: { seed: 'abc123' } })
    expect(screen.getByRole('status')).toHaveTextContent(/older movement list/i)

    await userEvent.click(screen.getByRole('button', { name: /generate complex/i }))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('does not warn on a link stamped with the current movement list', () => {
    renderGenerator({
      initialSeed: 'abc123',
      initialSetup: { seed: 'abc123', vocabVersion: VOCAB_VERSION },
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('describes the bell path for screen readers', () => {
    renderGenerator()
    const trail = screen.getByRole('img')
    expect(trail).toHaveAttribute('aria-label', expect.stringContaining('Bell path'))
    expect(trail.getAttribute('aria-label')).toMatch(/lowered to ground/)
  })

  it('numbers the trail circles by step so they match the sequence list', () => {
    const setup = {
      bells: 'single' as const,
      length: 5 as const,
      baseReps: 5,
      repScheme: 'descending' as const,
    }
    const seed = Array.from({ length: 100 }, (_, i) => `t${String(i).padStart(5, '0')}`).find(
      (candidate) =>
        generateComplex({ ...setup, rng: rngFromSeed(candidate) }).steps.some(
          (step) => step.descendTo !== null
        )
    )!
    const complex = generateComplex({ ...setup, rng: rngFromSeed(seed) })
    const lowerings = complex.steps.filter((step) => step.descendTo !== null).length
    expect(lowerings).toBeGreaterThan(0)

    renderGenerator({ initialSeed: seed, initialSetup: setup })

    const trail = screen.getByRole('img')
    const labels = Array.from(trail.querySelectorAll('text'))
      .map((node) => node.textContent ?? '')
      .filter((text) => /^\d+$/.test(text))
    expect(labels).toEqual(complex.steps.map((_, index) => String(index + 1)))

    const sequence = screen.getByRole('list', { name: /the sequence/i })
    expect(within(sequence).getAllByRole('listitem')).toHaveLength(labels.length)

    expect(trail.querySelectorAll('[data-trail-point="lowering"]')).toHaveLength(lowerings)
    complex.steps.forEach((step) => {
      if (step.descendTo) {
        expect(trail.getAttribute('aria-label')).toMatch(
          new RegExp(`lowered to ${step.descendTo}`, 'i')
        )
      }
    })
  })

  it('announces a new complex, not just the same one restated', async () => {
    const user = userEvent.setup()
    const { container } = renderGenerator()
    const live = container.querySelector('[aria-live="polite"]')
    const before = live?.textContent
    expect(before).toMatch(/generated/i)

    await user.click(screen.getByRole('button', { name: /generate complex/i }))
    expect(live?.textContent).toMatch(/generated/i)
    expect(live?.textContent).not.toBe(before)
  })

  it('honours a length chosen through the controls', async () => {
    const user = userEvent.setup()
    renderGenerator()
    await user.click(screen.getByRole('radio', { name: '5' }))
    await user.click(screen.getByRole('button', { name: /generate complex/i }))
    const sequence = screen.getByRole('list', { name: /the sequence/i })
    expect(within(sequence).getAllByRole('listitem')).toHaveLength(5)
  })

  it('says so plainly when the exclusions admit no legal complex', () => {
    renderGenerator({ initialSetup: { exclude: ['ballistic'] } })
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(/no complex/i)
    expect(screen.queryByRole('heading', { name: /the sequence/i })).not.toBeInTheDocument()
  })

  it('shares the complex on screen even after a control changes without regenerating', async () => {
    installClipboardSpy()
    const user = userEvent.setup()
    const { container } = renderGenerator()

    const displayedName = screen.getByRole('heading', { level: 2, name: /^The / }).textContent
    const displayedSteps = within(screen.getByRole('list', { name: /the sequence/i }))
      .getAllByRole('listitem')
      .map((item) => item.textContent)

    await user.click(screen.getByRole('radio', { name: /two bells/i }))
    expect(within(container).getByText(/one bell/i, { selector: 'p' })).toBeInTheDocument()
    expect(within(container).queryByText(/two bells/i, { selector: 'p' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /copy share link/i }))
    await vi.waitFor(() => expect(writeTextSpy).toHaveBeenCalled())
    const url = writeTextSpy.mock.calls[0][0] as string
    const decoded = decodeComplexSetup(new URL(url).searchParams)

    expect(decoded.bells).toBe('single')

    const regenerated = generateComplex({
      bells: decoded.bells!,
      length: decoded.length!,
      repScheme: decoded.repScheme!,
      baseReps: decoded.baseReps!,
      exclude: decoded.exclude ?? [],
      rng: rngFromSeed(decoded.seed!),
    })

    expect(displayedName).toBe(regenerated.name)
    expect(regenerated.steps).toHaveLength(displayedSteps.length)
    regenerated.steps.forEach((step, index) => {
      expect(displayedSteps[index]).toContain(step.displayName)
    })
  })

  it('rejects reps outside 1-20 with a field-level message instead of generating anyway', async () => {
    const user = userEvent.setup()
    renderGenerator()
    await user.click(screen.getByRole('button', { name: /more options/i }))
    const repsInput = screen.getByLabelText(/opening reps/i)

    await user.clear(repsInput)
    await user.type(repsInput, '999')

    expect(screen.getByText(/reps must be between 1 and 20/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /generate complex/i })).toBeDisabled()
    expect(screen.queryByRole('heading', { name: /no legal complex/i })).not.toBeInTheDocument()
  })

  it('lets the reps field be cleared and retyped instead of snapping to 0', async () => {
    const user = userEvent.setup()
    renderGenerator()
    await user.click(screen.getByRole('button', { name: /more options/i }))
    const repsInput = screen.getByLabelText(/opening reps/i) as HTMLInputElement

    await user.clear(repsInput)
    expect(repsInput.value).toBe('')

    await user.type(repsInput, '7')
    expect(repsInput.value).toBe('7')
  })

  it('keeps "No legal complex" reserved for genuine constraint failures, not bad reps input', async () => {
    const user = userEvent.setup()
    renderGenerator({ initialSetup: { exclude: ['ballistic'] } })
    expect(screen.getByRole('heading', { name: /no legal complex/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /more options/i }))
    const repsInput = screen.getByLabelText(/opening reps/i)
    await user.clear(repsInput)
    await user.type(repsInput, '0')

    expect(screen.getByText(/reps must be between 1 and 20/i)).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { name: /no legal complex/i })).toHaveLength(1)
  })

  it('renders a print card of the current complex and prints on demand', async () => {
    const user = userEvent.setup()
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    renderGenerator()
    const name = screen.getByRole('heading', { level: 2, name: /^The / }).textContent
    const card = screen.getByTestId('complex-print-card')
    expect(card.parentElement).toBe(document.body)
    expect(card).toHaveTextContent(name!)
    expect(card).toHaveTextContent(/seed=abc123/)

    await user.click(screen.getByRole('button', { name: /print \/ save pdf/i }))
    expect(print).toHaveBeenCalledOnce()
    print.mockRestore()
  })

  it('has no detectable accessibility violations', async () => {
    const { container } = renderGenerator()
    const results = await axe(container, axeOptions)
    expect(results.violations).toEqual([])
  })
})
