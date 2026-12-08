import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeedbackWidget } from '@/components/FeedbackWidget'

const gate = vi.hoisted(() => {
  let release!: () => void
  const promise = new Promise<void>((resolve) => {
    release = resolve
  })
  return { promise, release }
})

vi.mock('@/components/FeedbackReasonPanel', async () => {
  await gate.promise
  return await vi.importActual('@/components/FeedbackReasonPanel')
})

describe('FeedbackWidget reason panel focus', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', 'https://projektor.example.com/api/feedback/submit')
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('does not steal focus from an element the user moved to while the chunk loaded', async () => {
    const user = userEvent.setup()
    render(
      <>
        <button type="button">outside</button>
        <FeedbackWidget generatorId="test-gen" />
      </>
    )
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await waitFor(() => expect(screen.queryByLabelText(/rate this workout down/i)).toBeNull())

    const outside = screen.getByRole('button', { name: 'outside' })
    outside.focus()
    gate.release()

    expect(await screen.findByRole('button', { name: 'Too hard' })).not.toHaveFocus()
    expect(outside).toHaveFocus()
  })
})
