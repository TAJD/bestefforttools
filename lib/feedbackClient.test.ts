import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { isFeedbackEnabled, submitFeedback } from './feedbackClient'

const ENDPOINT = 'https://projektor.example.com/api/feedback/submit'
const TOKEN = 'fs_test_token'

describe('isFeedbackEnabled', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns false when both env vars are absent', () => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', '')
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', '')
    expect(isFeedbackEnabled()).toBe(false)
  })

  it('returns false when only one env var is set', () => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', '')
    expect(isFeedbackEnabled()).toBe(false)
  })

  it('returns true when both env vars are set', () => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', TOKEN)
    expect(isFeedbackEnabled()).toBe(true)
  })
})

describe('submitFeedback', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', TOKEN)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('no-ops and returns false when env vars are absent', async () => {
    vi.unstubAllEnvs()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const result = await submitFeedback({ rating: 1 })

    expect(result).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends the correct payload for a rating submission', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await submitFeedback({ rating: 1, sourceUrl: 'https://ironvolume.com/x' })

    expect(result).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(ENDPOINT)
    expect(init.method).toBe('POST')
    expect(init.headers).toMatchObject({
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    })
    const body = JSON.parse(init.body)
    expect(body).toMatchObject({
      rating: 1,
      ratingScale: 'thumbs',
      sourceUrl: 'https://ironvolume.com/x',
    })
  })

  it('sends rating, ratingScale and body together in one row', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)

    await submitFeedback({ rating: -1, body: 'Too hard' })

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      rating: -1,
      ratingScale: 'thumbs',
      body: 'Too hard',
    })
  })

  it('body-only submission omits rating and ratingScale', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)

    await submitFeedback({ body: 'Loved this workout' })

    const [, init] = fetchMock.mock.calls[0]
    const body = JSON.parse(init.body)
    expect(body).not.toHaveProperty('rating')
    expect(body).not.toHaveProperty('ratingScale')
    expect(body.body).toBe('Loved this workout')
  })

  it('includes appVersion when the commit SHA env var is present', async () => {
    vi.stubEnv('NEXT_PUBLIC_COMMIT_SHA', 'abcdef1234567890')
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)

    await submitFeedback({ rating: -1 })

    const [, init] = fetchMock.mock.calls[0]
    const body = JSON.parse(init.body)
    expect(body.appVersion).toBe('abcdef1')
  })

  it('omits appVersion when the commit SHA env var is absent', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)

    await submitFeedback({ rating: -1 })

    const [, init] = fetchMock.mock.calls[0]
    const body = JSON.parse(init.body)
    expect(body).not.toHaveProperty('appVersion')
  })

  it('returns false and does not throw when fetch rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network error')))

    await expect(submitFeedback({ rating: 1 })).resolves.toBe(false)
  })

  it.each([400, 401, 429])('returns false on a %d response', async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })))

    const result = await submitFeedback({ rating: 1 })

    expect(result).toBe(false)
  })
})
