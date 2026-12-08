import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import MissingPrompt from '@/components/MissingPrompt'
import { submitFeedback } from '@/lib/feedbackClient'
import { PROMPT_MIN_HEIGHT } from '@/components/feedbackStyles'
import { FEEDBACK_PROMPTS_KEY } from '@/lib/feedbackPrompts'

vi.mock('@/lib/feedbackClient', async (orig) => ({
  ...(await orig<typeof import('@/lib/feedbackClient')>()),
  submitFeedback: vi.fn(),
}))

const mocked = vi.mocked(submitFeedback)
const store = new Map<string, string>()
const storage = window.localStorage as unknown as Record<string, ReturnType<typeof vi.fn>>
const promptState = () => JSON.parse(store.get(FEEDBACK_PROMPTS_KEY)!)

describe('MissingPrompt', () => {
  beforeEach(() => {
    store.clear()
    storage.getItem.mockImplementation((k: string) => store.get(k) ?? null)
    storage.setItem.mockImplementation((k: string, v: string) => void store.set(k, v))
    mocked.mockReset()
    mocked.mockResolvedValue(true)
  })
  afterEach(() => {
    storage.getItem.mockReset()
    storage.setItem.mockReset()
  })

  it('renders the region, textarea and Not now, with Send disabled when empty', () => {
    const { container } = render(<MissingPrompt pageId="updates" />)
    expect(screen.getByRole('region', { name: "What's missing?" })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: "What's missing?" })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Not now' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('aria-disabled', 'true')
    expect(container.querySelector('[data-missing-prompt] > div')).toHaveClass(PROMPT_MIN_HEIGHT)
  })

  it('does not focus anything on mount', () => {
    render(<MissingPrompt pageId="updates" />)
    expect(document.body).toHaveFocus()
  })

  it('records lastShown on mount', () => {
    render(<MissingPrompt pageId="updates" />)
    expect(promptState().missing.lastShown).toBeGreaterThan(0)
  })

  it('posts the exact payload and records the reply', async () => {
    const user = userEvent.setup()
    render(<MissingPrompt pageId="history" />)
    await user.type(screen.getByRole('textbox'), '  a rowing timer  ')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(mocked).toHaveBeenCalledTimes(1)
    expect(mocked.mock.calls[0][0]).toEqual({
      generatorId: 'history',
      trigger: 'page',
      type: 'missing',
      body: 'a rowing timer',
      sourceUrl: window.location.href.split('?')[0].split('#')[0],
    })
    expect(await screen.findByRole('status')).toHaveTextContent('Thanks, noted.')
    expect(promptState().missing.pausedUntil).toBeGreaterThan(Date.now())
  })

  it('does not send empty text', async () => {
    const user = userEvent.setup()
    render(<MissingPrompt pageId="updates" />)
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(mocked).not.toHaveBeenCalled()
  })

  it('Not now counts a dismissal and shows a status', async () => {
    const user = userEvent.setup()
    render(<MissingPrompt pageId="updates" />)
    await user.click(screen.getByRole('button', { name: 'Not now' }))
    expect(promptState().missing.dismissals).toBe(1)
    expect(await screen.findByRole('status')).toHaveTextContent('No problem.')
  })

  it('shows an alert on failure, keeps the text, and Retry sends once', async () => {
    const user = userEvent.setup()
    mocked.mockResolvedValueOnce(false)
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'a thing')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Couldn’t send. Your note is still here.')
    expect(screen.getByRole('textbox')).toHaveValue('a thing')
    expect(screen.queryByRole('button', { name: 'Not now' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(mocked).toHaveBeenCalledTimes(2)
    expect(await screen.findByRole('status')).toHaveTextContent('Thanks, noted.')
  })

  it('sends once on a double click', async () => {
    let resolve!: (v: boolean) => void
    mocked.mockReturnValue(new Promise<boolean>((r) => (resolve = r)))
    const user = userEvent.setup()
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'x')
    const send = screen.getByRole('button', { name: 'Send' })
    await act(async () => {
      send.click()
      send.click()
    })
    expect(mocked).toHaveBeenCalledTimes(1)
    await act(async () => resolve(true))
  })

  it('focuses the status only when focus was inside the prompt', async () => {
    const user = userEvent.setup()
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByText('Thanks, noted.')).toHaveFocus()
  })

  it('does not steal focus from elsewhere when a slow send finishes', async () => {
    const user = userEvent.setup()
    let resolve!: (v: boolean) => void
    mocked.mockReturnValue(new Promise<boolean>((r) => (resolve = r)))
    render(
      <>
        <button type="button">outside</button>
        <MissingPrompt pageId="updates" />
      </>
    )
    await user.type(screen.getByRole('textbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    const outside = screen.getByRole('button', { name: 'outside' })
    outside.focus()
    await act(async () => resolve(true))
    expect(await screen.findByText('Thanks, noted.')).toBeInTheDocument()
    expect(outside).toHaveFocus()
  })

  it('has no axe violations', async () => {
    const { container } = render(<MissingPrompt pageId="updates" />)
    expect((await axe(container)).violations).toEqual([])
  })
})
