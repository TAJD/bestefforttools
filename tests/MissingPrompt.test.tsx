import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import MissingPrompt from '@/components/MissingPrompt'
import { submitFeedback } from '@/lib/feedbackClient'
import { PROMPT_CARD_CLASSES, PROMPT_INNER_HEIGHT } from '@/components/feedbackStyles'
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

  it('tabs textarea, Send, then Not now', async () => {
    const user = userEvent.setup()
    render(<MissingPrompt pageId="updates" />)
    await user.tab()
    expect(screen.getByRole('textbox', { name: "What's missing?" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Send' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Not now' })).toHaveFocus()
  })

  it('renders the region, textarea and Not now, with Send disabled when empty', () => {
    const { container } = render(<MissingPrompt pageId="updates" />)
    expect(screen.getByRole('region', { name: "What's missing?" })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: "What's missing?" })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Not now' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('aria-disabled', 'true')
    expect(container.querySelector('[data-missing-prompt]')!.className).toBe(PROMPT_CARD_CLASSES)
    expect(container.querySelector('[data-missing-prompt] > div')).toHaveClass(PROMPT_INNER_HEIGHT)
  })

  it('does not focus anything on mount', () => {
    render(<MissingPrompt pageId="updates" />)
    expect(document.body).toHaveFocus()
  })

  it('records lastShown on mount when IntersectionObserver is unavailable', () => {
    render(<MissingPrompt pageId="updates" />)
    expect(promptState().missing.lastShown).toBeGreaterThan(0)
  })

  describe('with IntersectionObserver', () => {
    let trigger: (ratio: number, isIntersecting?: boolean) => void
    beforeEach(() => {
      class FakeIO {
        constructor(cb: (e: Partial<IntersectionObserverEntry>[]) => void) {
          trigger = (ratio, isIntersecting = ratio > 0) =>
            cb([{ intersectionRatio: ratio, isIntersecting }])
        }
        observe() {}
        disconnect() {}
        unobserve() {}
      }
      vi.stubGlobal('IntersectionObserver', FakeIO)
    })
    afterEach(() => vi.unstubAllGlobals())

    it('records lastShown only once the prompt is at least half visible', () => {
      render(<MissingPrompt pageId="updates" />)
      expect(store.get(FEEDBACK_PROMPTS_KEY)).toBeUndefined()
      act(() => trigger(0.3))
      expect(store.get(FEEDBACK_PROMPTS_KEY)).toBeUndefined()
      act(() => trigger(0.5))
      const first = promptState().missing.lastShown
      expect(first).toBeGreaterThan(0)
      act(() => trigger(1))
      expect(promptState().missing.lastShown).toBe(first)
    })

    it('still records when answered before it was ever seen', async () => {
      const user = userEvent.setup()
      render(<MissingPrompt pageId="updates" />)
      await user.click(screen.getByRole('button', { name: 'Not now' }))
      expect(promptState().missing.lastShown).toBeGreaterThan(0)
    })
  })

  it('has a status live region in the DOM from mount', () => {
    render(<MissingPrompt pageId="updates" />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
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
    expect(screen.getByRole('button', { name: 'Not now' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(mocked).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks, noted.'))
  })

  it('keeps textarea, Send, Retry, Not now tab order when failed and while retrying', async () => {
    const user = userEvent.setup()
    mocked.mockResolvedValueOnce(false)
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'a thing')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByRole('alert')
    const order = ['textbox', 'Send', 'Retry', 'Not now']
    const focusedName = () => {
      const el = document.activeElement as HTMLElement
      return el.tagName === 'TEXTAREA' ? 'textbox' : el.textContent
    }
    screen.getByRole('textbox').focus()
    for (const [i, name] of order.entries()) {
      expect(focusedName()).toBe(name)
      if (i < order.length - 1) await user.tab()
    }
    mocked.mockReturnValueOnce(new Promise(() => {}))
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    screen.getByRole('textbox').focus()
    await user.tab()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Sending…' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Not now' })).toHaveFocus()
  })

  it('Not now after a failure records a dismissal', async () => {
    const user = userEvent.setup()
    mocked.mockResolvedValueOnce(false)
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'a thing')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByRole('alert')
    await user.click(screen.getByRole('button', { name: 'Not now' }))
    expect(promptState().missing.dismissals).toBe(1)
    expect(screen.getByRole('status')).toHaveTextContent('No problem.')
  })

  it('Retry is disabled and a no-op when the text is cleared', async () => {
    const user = userEvent.setup()
    mocked.mockResolvedValueOnce(false)
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'a')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByRole('alert')
    await user.clear(screen.getByRole('textbox'))
    const retry = screen.getByRole('button', { name: 'Retry' })
    expect(retry).toHaveAttribute('aria-disabled', 'true')
    await user.click(retry)
    expect(mocked).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['success', true],
    ['failure', false],
  ])('does not move focus after %s when the user clicked away', async (_n, ok) => {
    const user = userEvent.setup()
    let resolve!: (v: boolean) => void
    mocked.mockReturnValue(new Promise<boolean>((r) => (resolve = r)))
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await user.click(document.body)
    expect(document.body).toHaveFocus()
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    await act(async () => resolve(ok))
    expect(focus).not.toHaveBeenCalled()
    expect(document.body).toHaveFocus()
    focus.mockRestore()
  })

  it('focuses without scrolling', async () => {
    const user = userEvent.setup()
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks, noted.'))
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    focus.mockRestore()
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
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks, noted.'))
    const wrapper = document.querySelector('[data-missing-done]')
    expect(wrapper).toHaveFocus()
    expect(screen.getByRole('status')).not.toHaveFocus()
    expect(wrapper).not.toHaveAttribute('role')
    expect(wrapper!.querySelector('[aria-hidden="true"]')).toHaveTextContent('Thanks, noted.')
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
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks, noted.'))
    expect(outside).toHaveFocus()
  })

  it('has no axe violations', async () => {
    const { container } = render(<MissingPrompt pageId="updates" />)
    expect((await axe(container)).violations).toEqual([])
  })

  it('stays named and axe-clean in the failed and sent states', async () => {
    const user = userEvent.setup()
    mocked.mockResolvedValueOnce(false)
    const { container } = render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByRole('alert')
    expect(screen.getByRole('region', { name: "What's missing?" })).toBeInTheDocument()
    expect((await axe(container)).violations).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks, noted.'))
    expect(screen.getByRole('region', { name: "What's missing?" })).toBeInTheDocument()
    expect((await axe(container)).violations).toEqual([])
  })

  it('Not now works while a send is in flight, and a later success still records the reply', async () => {
    const user = userEvent.setup()
    let resolve!: (v: boolean) => void
    mocked.mockReturnValue(new Promise<boolean>((r) => (resolve = r)))
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    const notNow = screen.getByRole('button', { name: 'Not now' })
    expect(notNow).not.toHaveAttribute('aria-disabled')
    await user.click(notNow)
    expect(screen.getByRole('status')).toHaveTextContent('No problem.')
    expect(promptState().missing.dismissals).toBe(1)
    await act(async () => resolve(true))
    expect(screen.getByRole('status')).toHaveTextContent('No problem.')
    expect(promptState().missing.pausedUntil).toBeGreaterThan(Date.now())
  })

  it('ignores a failed send that lands after Not now', async () => {
    const user = userEvent.setup()
    let resolve!: (v: boolean) => void
    mocked.mockReturnValue(new Promise<boolean>((r) => (resolve = r)))
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await user.click(screen.getByRole('button', { name: 'Not now' }))
    await act(async () => resolve(false))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('No problem.')
  })

  it('styles a disabled Retry like Send', async () => {
    const user = userEvent.setup()
    mocked.mockResolvedValueOnce(false)
    render(<MissingPrompt pageId="updates" />)
    await user.type(screen.getByRole('textbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByRole('alert')
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveClass('aria-disabled:opacity-50')
  })

  it('keeps the same total height class in every state', async () => {
    const user = userEvent.setup()
    mocked.mockResolvedValueOnce(false)
    const { container } = render(<MissingPrompt pageId="updates" />)
    const inner = () => container.querySelector('[data-missing-prompt] > div')
    expect(inner()).toHaveClass(PROMPT_INNER_HEIGHT)
    expect(inner()!.querySelector('.grid')).toHaveClass('grid-rows-[80px_auto]')
    await user.type(screen.getByRole('textbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    const alert = await screen.findByRole('alert')
    expect(inner()).toHaveClass(PROMPT_INNER_HEIGHT)
    expect(inner()!.querySelector('.grid')).toHaveClass('grid-rows-[minmax(36px,auto)_44px_auto]')
    expect(alert).toHaveClass('pb-2')
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks, noted.'))
    expect(inner()).toHaveClass(PROMPT_INNER_HEIGHT)
    expect(document.querySelector('[data-missing-done]')).toHaveClass(PROMPT_INNER_HEIGHT)
  })

  it('observes with thresholds 0.5 and 1 and disconnects on unmount', () => {
    const disconnect = vi.fn()
    const seen: IntersectionObserverInit[] = []
    class FakeIO {
      constructor(_cb: unknown, opts: IntersectionObserverInit) {
        seen.push(opts)
      }
      observe() {}
      disconnect = disconnect
    }
    vi.stubGlobal('IntersectionObserver', FakeIO)
    const { unmount } = render(<MissingPrompt pageId="updates" />)
    expect(seen[0].threshold).toEqual([0.5, 1])
    unmount()
    expect(disconnect).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
