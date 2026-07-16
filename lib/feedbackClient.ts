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

export interface SubmitFeedbackInput {
  rating?: -1 | 1
  body?: string
  sourceUrl?: string
}

/** Posts one feedback row. Never throws — returns false on any failure. */
export async function submitFeedback(input: SubmitFeedbackInput): Promise<boolean> {
  const endpoint = process.env.NEXT_PUBLIC_FEEDBACK_ENDPOINT
  const token = process.env.NEXT_PUBLIC_FEEDBACK_TOKEN
  if (!endpoint || !token) return false

  const appVersion = process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7)

  const payload = {
    ...(input.rating !== undefined ? { rating: input.rating, ratingScale: 'thumbs' as const } : {}),
    ...(input.body !== undefined ? { body: input.body } : {}),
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
