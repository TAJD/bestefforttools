import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeedbackWidget } from '@/components/FeedbackWidget'

async function rateUp(props: { sourceUrl?: string }) {
  vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', 'https://projektor.example.com/api/feedback/submit')
  vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
  render(<FeedbackWidget generatorId="g" {...props} />)
  await userEvent.click(screen.getByLabelText(/rate this workout up/i))
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1))
  return JSON.parse((fetch as ReturnType<typeof vi.fn>).mock.calls[0][1].body)
}

describe('FeedbackWidget sourceUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    window.history.pushState({}, '', '/')
  })

  it('strips query and hash from the location fallback', async () => {
    window.history.pushState({}, '', '/tool?seed=abc#top')
    const payload = await rateUp({})
    expect(payload.sourceUrl).toBe(`${window.location.origin}/tool`)
  })

  it('keeps an explicit sourceUrl untouched', async () => {
    const payload = await rateUp({ sourceUrl: 'https://www.ironvolume.com/x?seed=abc' })
    expect(payload.sourceUrl).toBe('https://www.ironvolume.com/x?seed=abc')
  })
})
