import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Feedback } from '@/viteapp/pages/Feedback'

describe('Feedback', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('posts comments with the page trigger', async () => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', 'https://projektor.example.com/api/feedback/submit')
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
    render(<Feedback />)
    await userEvent.type(await screen.findByRole('textbox'), 'hi')
    await userEvent.click(screen.getByRole('button', { name: /send/i }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1))
    expect(JSON.parse((fetch as ReturnType<typeof vi.fn>).mock.calls[0][1].body).body).toBe(
      '[gen:feedback-page][vp:desktop][trigger:page] hi'
    )
  })

  it('links to the feedback mailto address', () => {
    render(<Feedback />)

    expect(screen.getByRole('link', { name: 'Email feedback' })).toHaveAttribute(
      'href',
      'mailto:feedback@ironvolume.com'
    )
  })
})
