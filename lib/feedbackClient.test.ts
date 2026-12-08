import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { isFeedbackEnabled, stripQuery, submitFeedback } from './feedbackClient'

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

describe('stripQuery', () => {
  it('drops query and hash', () => {
    expect(stripQuery('https://ironvolume.com/tools/x?seed=1#top')).toBe(
      'https://ironvolume.com/tools/x'
    )
  })

  it('leaves clean urls alone and handles relative paths', () => {
    expect(stripQuery('https://ironvolume.com/feedback')).toBe('https://ironvolume.com/feedback')
    expect(stripQuery('/feedback?a=1')).toBe('/feedback')
    expect(stripQuery('')).toBe('')
  })
})

describe('submitFeedback tags and submitterLabel', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', TOKEN)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  async function send(input: Parameters<typeof submitFeedback>[0]) {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    await submitFeedback(input)
    return JSON.parse(fetchMock.mock.calls[0][1].body)
  }

  it('adds difficulty and type tags after the trigger', async () => {
    const p = await send({ generatorId: 'g', difficulty: 'hard', type: 'idea', body: 'hi' })
    expect(p.body).toMatch(
      /^\[gen:g\]\[vp:\w+\]\[trigger:result\]\[difficulty:hard\]\[type:idea\] hi$/
    )
  })

  it('tags without a generatorId and escapes a bracketed body', async () => {
    const p = await send({ type: 'bug', body: '[x] y' })
    expect(p.body).toBe('[vp:desktop][trigger:page][type:bug] \\[x] y')
  })

  it('sends submitterLabel only when present, capped at 200 chars', async () => {
    expect(await send({ rating: 1 })).not.toHaveProperty('submitterLabel')
    expect(await send({ rating: 1, submitterLabel: '   ' })).not.toHaveProperty('submitterLabel')
    const p = await send({ rating: 1, submitterLabel: 'a'.repeat(300) })
    expect(p.submitterLabel).toHaveLength(200)
  })
})

describe('submitFeedback prefix edge cases', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', TOKEN)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  async function bodyOf(input: Parameters<typeof submitFeedback>[0]) {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    await submitFeedback(input)
    return JSON.parse(fetchMock.mock.calls[0][1].body).body
  }

  it('escapes a leading bracket even when no tags are emitted', async () => {
    expect(await bodyOf({ body: '[gen:x] spoof' })).toBe('\\[gen:x] spoof')
  })

  it('sends a prefix-only body for a type-only submission', async () => {
    expect(await bodyOf({ type: 'praise' })).toBe('[vp:desktop][trigger:page][type:praise]')
  })

  it('places reason after type', async () => {
    expect(await bodyOf({ type: 'idea', reasons: ['a', 'b'], body: 'x' })).toBe(
      '[vp:desktop][trigger:page][type:idea][reason:a,b] x'
    )
  })
})
