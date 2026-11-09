import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HyroxWodModal } from '@/components/HyroxWodModal'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { HyroxTransitionModal } from '@/components/HyroxTransitionModal'
import { HyroxPacingCalculator } from '@/viteapp/pages/HyroxPacingCalculator'
import { hyroxGeneratorFooterUrl } from '@/lib/hyroxShareFooter'
import { encodeWodSetup, decodeWodSetup, hasWodSetupParams } from '@/lib/hyroxWodSetupLink'
import {
  encodeGenericSetup,
  decodeGenericSetup,
  hasGenericSetupParams,
} from '@/lib/hyroxGenericShareLink'
import {
  encodeTransitionSetup,
  decodeTransitionSetup,
  hasTransitionSetupParams,
} from '@/lib/hyroxTransitionShareLink'

const writeText = vi.fn<(s: string) => Promise<void>>()

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
})

async function copyAll(): Promise<{ link: string; text: string }> {
  writeText.mockClear()
  fireEvent.click(screen.getByRole('button', { name: 'Copy share link' }))
  await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1))
  fireEvent.click(screen.getByRole('button', { name: 'Copy workout as plain text' }))
  await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2))
  return { link: writeText.mock.calls[0][0], text: writeText.mock.calls[1][0] }
}

describe('IV-341: share output reflects the inputs that produced the result', () => {
  it('WOD modal: editing setup after generating does not change the share', async () => {
    render(
      <HyroxWodModal
        isOpen
        onClose={() => {}}
        initialFormat="intervals"
        initialExerciseIds={[5, 6, 7]}
        initialWorkSeconds={90}
        initialRestSeconds={30}
        initialTotalRounds={5}
        initialSeed="abc123"
      />
    )
    await screen.findByRole('button', { name: 'Copy share link' })
    const before = await copyAll()
    fireEvent.click(screen.getByRole('button', { name: /edit setup/i }))
    fireEvent.click(screen.getByRole('radio', { name: /amrap/i }))
    const after = await copyAll()
    expect(after).toEqual(before)
    expect(after.text).toMatch(/interval/i)
  })

  it('generic modal: toggling running after generating does not change the share', async () => {
    render(
      <HyroxGenericModal
        isOpen
        onClose={() => {}}
        initialTimeBoxValue={20}
        initialExerciseCount={3}
        initialSelectedExerciseIds={[1, 4, 6]}
        initialIncludeRunning={false}
        initialSeed="abc123"
      />
    )
    await screen.findByRole('button', { name: 'Copy share link' })
    const before = await copyAll()
    fireEvent.click(document.getElementById('hyrox-generic-include-running')!)
    const after = await copyAll()
    expect(after).toEqual(before)
  })

  it('transition modal: moving the slider after generating does not change the share', async () => {
    render(
      <HyroxTransitionModal
        isOpen
        onClose={() => {}}
        initialExerciseId={3}
        initialTimeBoxValue={25}
        initialPercentageRaceDistance={50}
        initialIncludeRunning
        initialSeed="abc123"
      />
    )
    await screen.findByRole('button', { name: 'Copy share link' })
    const before = await copyAll()
    fireEvent.change(document.getElementById('transition-race-distance')!, {
      target: { value: '100' },
    })
    const after = await copyAll()
    expect(after).toEqual(before)
  })

  it('pacing calculator: changing bias without recalculating does not change the share', async () => {
    render(<HyroxPacingCalculator />)
    fireEvent.click(screen.getByRole('button', { name: /calculate/i }))
    await screen.findByRole('button', { name: 'Copy share link' })
    const before = await copyAll()
    fireEvent.click(screen.getByRole('button', { name: /more options/i }))
    fireEvent.change(document.getElementById('pace-bias')!, { target: { value: '10' } })
    const after = await copyAll()
    expect(after).toEqual(before)
  })
})

describe('IV-341: card footer URLs open the same workout', () => {
  it('WOD footer carries the full setup query', () => {
    const qs = encodeWodSetup({
      format: 'emom',
      exerciseIds: [1, 2],
      intervalSeconds: 60,
      durationMinutes: 12,
      seed: 'abc123',
    })
    const params = new URLSearchParams(hyroxGeneratorFooterUrl(qs).split('?')[1])
    expect(hasWodSetupParams(params)).toBe(true)
    expect(decodeWodSetup(params).seed).toBe('abc123')
  })

  it('generic footer carries the full setup query', () => {
    const qs = encodeGenericSetup({
      timeBoxValue: 20,
      exerciseCount: 3,
      selectedExerciseIds: [1, 4, 6],
      includeRunning: false,
      seed: 'abc123',
    })
    const params = new URLSearchParams(hyroxGeneratorFooterUrl(qs).split('?')[1])
    expect(hasGenericSetupParams(params)).toBe(true)
    expect(decodeGenericSetup(params).selectedExerciseIds).toEqual([1, 4, 6])
  })

  it('transition footer carries the full setup query', () => {
    const qs = encodeTransitionSetup({
      exerciseId: 3,
      timeBoxValue: 25,
      percentageRaceDistance: 50,
      includeRunning: true,
      seed: 'abc123',
    })
    const params = new URLSearchParams(hyroxGeneratorFooterUrl(qs).split('?')[1])
    expect(hasTransitionSetupParams(params)).toBe(true)
    expect(decodeTransitionSetup(params).seed).toBe('abc123')
  })
})
