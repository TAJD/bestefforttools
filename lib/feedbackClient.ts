/**
 * Client for projektor's public feedback-source endpoint. The token is a
 * per-source, write-only, rate-limited public key (same trust model as a
 * Stripe publishable key) — safe to inline via NEXT_PUBLIC_* at build time.
 */

const TIMEOUT_MS = 5000

export function isFeedbackEnabled(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_FEEDBACK_ENDPOINT && process.env.NEXT_PUBLIC_FEEDBACK_TOKEN
  )
}

export type FeedbackTrigger = 'result' | 'completed' | 'page'

export interface SubmitFeedbackInput {
  rating?: -1 | 1
  body?: string
  sourceUrl?: string
  generatorId?: string
  trigger?: FeedbackTrigger
  reasons?: readonly string[]
  difficulty?: 'easy' | 'right' | 'hard'
  type?: 'bug' | 'idea' | 'missing' | 'praise'
  submitterLabel?: string
}

const SUBMITTER_LABEL_MAX = 200

export function stripQuery(url: string): string {
  return url.replace(/[?#].*$/s, '')
}

function currentViewport(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'desktop'
  return window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop'
}

function withContextPrefix(input: SubmitFeedbackInput): string | undefined {
  if (!input.generatorId && !input.type && !input.difficulty) return input.body
  const gen = input.generatorId ? `[gen:${input.generatorId}]` : ''
  const trigger = input.trigger ?? (input.generatorId ? 'result' : 'page')
  const difficulty = input.difficulty ? `[difficulty:${input.difficulty}]` : ''
  const type = input.type ? `[type:${input.type}]` : ''
  const reasons = input.reasons?.length ? `[reason:${input.reasons.join(',')}]` : ''
  const prefix = `${gen}[vp:${currentViewport()}][trigger:${trigger}]${difficulty}${type}${reasons}`
  const text = input.body?.startsWith('[') ? `\\${input.body}` : input.body
  return text ? `${prefix} ${text}` : prefix
}

/** Posts one feedback row. Never throws — returns false on any failure. */
export async function submitFeedback(input: SubmitFeedbackInput): Promise<boolean> {
  const endpoint = process.env.NEXT_PUBLIC_FEEDBACK_ENDPOINT
  const token = process.env.NEXT_PUBLIC_FEEDBACK_TOKEN
  if (!endpoint || !token) return false

  const appVersion = process.env.NEXT_PUBLIC_COMMIT_SHA?.slice(0, 7)

  const body = withContextPrefix(input)
  const submitterLabel = input.submitterLabel?.trim().slice(0, SUBMITTER_LABEL_MAX)
  const payload = {
    ...(submitterLabel ? { submitterLabel } : {}),
    ...(input.rating !== undefined ? { rating: input.rating, ratingScale: 'thumbs' as const } : {}),
    ...(body !== undefined ? { body } : {}),
    ...(input.sourceUrl !== undefined ? { sourceUrl: input.sourceUrl } : {}),
    ...(appVersion ? { appVersion } : {}),
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return res.ok
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.debug('Feedback submission failed:', err)
    }
    return false
  }
}
