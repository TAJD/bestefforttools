import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import DifficultyPrompt from '@/components/DifficultyPrompt'
import { submitFeedback } from '@/lib/feedbackClient'
import { FEEDBACK_PROMPTS_KEY } from '@/lib/feedbackPrompts'

vi.mock('@/lib/feedbackClient', async (orig) => ({
  ...(await orig<typeof import('@/lib/feedbackClient')>()),
  submitFeedback: vi.fn(),
}))

const mocked = vi.mocked(submitFeedback)
const props = { generatorId: 'gen-a', seed: 's1', sourceUrl: 'https://x.test/p?seed=s1' }
const store = new Map<string, string>()
const storage = window.localStorage as unknown as Record<string, ReturnType<typeof vi.fn>>
const promptState = () => JSON.parse(store.get(FEEDBACK_PROMPTS_KEY)!)

describe('DifficultyPrompt', () => {
  beforeEach(() => {
    store.clear()
    storage.getItem.mockImplementation((k: string) => store.get(k) ?? null)
    storage.setItem.mockImplementation((k: string, v: string) => void store.set(k, v))
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', 'https://projektor.example.com/api/feedback/submit')
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
    mocked.mockReset()
    mocked.mockResolvedValue(true)
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    storage.getItem.mockReset()
    storage.setItem.mockReset()
  })

  it('renders three buttons when eligible', async () => {
    render(<DifficultyPrompt {...props} />)
    expect(screen.getByRole('group', { name: 'How was the difficulty?' })).toBeInTheDocument()
    for (const n of ['Too easy', 'About right', 'Too hard', 'Not now']) {
      expect(screen.getByRole('button', { name: n })).toBeInTheDocument()
    }
  })

  it('renders nothing when not eligible', () => {
    store.set(
      FEEDBACK_PROMPTS_KEY,
      JSON.stringify({
        difficulty: { seeds: ['gen-a:s1'], dismissals: 0, pausedUntil: 0, lastShown: 1 },
      })
    )
    const { container } = render(<DifficultyPrompt {...props} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('records shown on mount, so a remount for the same seed renders nothing', () => {
    const first = render(<DifficultyPrompt {...props} />)
    expect(screen.getByRole('button', { name: 'Too hard' })).toBeInTheDocument()
    first.unmount()
    const second = render(<DifficultyPrompt {...props} />)
    expect(second.container).toBeEmptyDOMElement()
  })

  it('stays visible after re-render once recorded', () => {
    const { rerender } = render(<DifficultyPrompt {...props} />)
    rerender(<DifficultyPrompt {...props} />)
    expect(screen.getByRole('button', { name: 'Too hard' })).toBeInTheDocument()
  })

  it('posts the difficulty, then records the reply and focuses the status', async () => {
    const user = userEvent.setup()
    render(<DifficultyPrompt {...props} />)
    await user.click(screen.getByRole('button', { name: 'Too hard' }))
    expect(mocked).toHaveBeenCalledTimes(1)
    const arg = mocked.mock.calls[0][0]
    expect(arg).toEqual({
      generatorId: 'gen-a',
      trigger: 'completed',
      difficulty: 'hard',
      sourceUrl: 'https://x.test/p?seed=s1',
    })
    expect(arg).not.toHaveProperty('rating')
    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('Thanks, noted.')
    expect(status).toHaveFocus()
    expect(promptState().difficulty.pausedUntil).toBeGreaterThan(Date.now())
  })

  it('sends once on a double tap', async () => {
    let resolve!: (v: boolean) => void
    mocked.mockReturnValue(new Promise<boolean>((r) => (resolve = r)))
    render(<DifficultyPrompt {...props} />)
    const easy = screen.getByRole('button', { name: 'Too easy' })
    const hard = screen.getByRole('button', { name: 'Too hard' })
    await act(async () => {
      easy.click()
      easy.click()
      hard.click()
    })
    expect(mocked).toHaveBeenCalledTimes(1)
    expect(hard).toHaveAttribute('aria-disabled', 'true')
    await act(async () => resolve(true))
  })

  it('shows an alert on failure, focuses Retry, and Retry succeeds', async () => {
    const user = userEvent.setup()
    mocked.mockResolvedValueOnce(false)
    render(<DifficultyPrompt {...props} />)
    await user.click(screen.getByRole('button', { name: 'About right' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Couldn’t send.')
    const retry = screen.getByRole('button', { name: 'Retry' })
    expect(retry).toHaveFocus()
    expect(promptState().difficulty.pausedUntil).toBe(0)
    await user.click(retry)
    expect(await screen.findByRole('status')).toHaveTextContent('Thanks, noted.')
    expect(mocked).toHaveBeenCalledTimes(2)
    expect(mocked.mock.calls[1][0].difficulty).toBe('right')
  })

  it('keeps Retry mounted and focused while resending, with the alert on the text only', async () => {
    const user = userEvent.setup()
    mocked.mockResolvedValueOnce(false)
    render(<DifficultyPrompt {...props} />)
    await user.click(screen.getByRole('button', { name: 'Too easy' }))
    const alert = await screen.findByRole('alert')
    expect(alert).not.toContainElement(screen.getByRole('button', { name: 'Retry' }))

    let resolve!: (v: boolean) => void
    mocked.mockReturnValueOnce(new Promise<boolean>((r) => (resolve = r)))
    const retry = screen.getByRole('button', { name: 'Retry' })
    await user.click(retry)
    expect(screen.getByRole('button', { name: 'Retry' })).toBe(retry)
    expect(retry).toHaveFocus()
    expect(retry).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Sending')
    await act(async () => resolve(true))
    expect(await screen.findByText('Thanks, noted.')).toHaveFocus()
  })

  it('announces sending while the first send is in flight', async () => {
    let resolve!: (v: boolean) => void
    mocked.mockReturnValue(new Promise<boolean>((r) => (resolve = r)))
    render(<DifficultyPrompt {...props} />)
    await act(async () => screen.getByRole('button', { name: 'Too easy' }).click())
    expect(screen.getByRole('status')).toHaveTextContent('Sending')
    await act(async () => resolve(true))
  })

  it('two Not-now across two seeds pause the prompt', async () => {
    const user = userEvent.setup()
    const a = render(<DifficultyPrompt {...props} seed="a" />)
    await user.click(screen.getByRole('button', { name: 'Not now' }))
    expect(await screen.findByRole('status')).toHaveTextContent('No problem.')
    expect(mocked).not.toHaveBeenCalled()
    a.unmount()
    const b = render(<DifficultyPrompt {...props} seed="b" />)
    await user.click(screen.getByRole('button', { name: 'Not now' }))
    b.unmount()
    const c = render(<DifficultyPrompt {...props} seed="c" />)
    expect(c.container).toBeEmptyDOMElement()
  })

  it('renders nothing when feedback env is unset', () => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', '')
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', '')
    const { container } = render(<DifficultyPrompt {...props} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('arrow keys send nothing', async () => {
    const user = userEvent.setup()
    render(<DifficultyPrompt {...props} />)
    await user.tab()
    await user.keyboard('{ArrowRight}{ArrowDown}{ArrowLeft}')
    expect(mocked).not.toHaveBeenCalled()
  })

  it('has no axe violations', async () => {
    const { container } = render(<DifficultyPrompt {...props} />)
    await waitFor(async () => expect((await axe(container)).violations).toEqual([]))
  })
})
