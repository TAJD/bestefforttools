import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeedbackWidget } from '@/components/FeedbackWidget'

vi.mock('@/components/FeedbackReasonPanel', () => {
  throw new Error('chunk failed to load')
})

describe('FeedbackWidget when the reason chunk fails to load', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', 'https://projektor.example.com/api/feedback/submit')
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('falls back to a focused, usable comment box', async () => {
    const user = userEvent.setup()
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))

    const textarea = await screen.findByRole('textbox')
    await waitFor(() => expect(textarea).toHaveFocus())
    expect(screen.queryByRole('group')).not.toBeInTheDocument()

    await user.type(textarea, 'chunk down')
    await user.click(screen.getByRole('button', { name: /send/i }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    expect(JSON.parse((fetch as ReturnType<typeof vi.fn>).mock.calls[1][1].body).body).toBe(
      '[gen:test-gen][vp:desktop][trigger:result] chunk down'
    )
  })
})
