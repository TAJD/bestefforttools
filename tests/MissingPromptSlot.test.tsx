import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import MissingPromptSlot from '@/components/MissingPromptSlot'
import { Updates } from '@/viteapp/pages/Updates'
import { History } from '@/viteapp/pages/History'
import { PROMPT_CARD_CLASSES, PROMPT_INNER_HEIGHT } from '@/components/feedbackStyles'
import { FEEDBACK_PROMPTS_KEY } from '@/lib/feedbackPrompts'

const history = vi.hoisted(() => ({ count: 0 }))
vi.mock('@/lib/workoutHistory', () => ({
  loadHistory: () =>
    Array.from({ length: history.count }, (_, i) => ({
      id: `e${i}`,
      createdAt: 1_800_000_000_000 + i,
      favourite: false,
      type: 'amrap',
      focus: 'full-body',
      targetTime: 10,
      workout: { movements: [], rounds: 1, estimatedTime: 600 },
    })),
  clearHistory: vi.fn(),
  getCurrentStreak: () => 0,
  entryActivity: () => null,
  TOOL_LABEL: {},
  getLongestStreak: () => 0,
  getDailyWorkoutCounts: () => [],
  getTotalSessions: () => 0,
  historyToCsv: () => '',
  historyToJson: () => '{}',
  importHistoryFromJson: () => ({ imported: 0, skipped: 0 }),
}))

const store = new Map<string, string>()
const storage = window.localStorage as unknown as Record<string, ReturnType<typeof vi.fn>>
const PROMPT = "What's missing?"

describe('MissingPromptSlot', () => {
  beforeEach(() => {
    store.clear()
    storage.getItem.mockImplementation((k: string) => store.get(k) ?? null)
    storage.setItem.mockImplementation((k: string, v: string) => void store.set(k, v))
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', 'https://projektor.example.com/api/feedback/submit')
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
    history.count = 0
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    storage.getItem.mockReset()
    storage.setItem.mockReset()
  })

  it('renders the prompt when eligible', async () => {
    render(<MissingPromptSlot pageId="updates" />)
    expect(await screen.findByRole('region', { name: PROMPT })).toBeInTheDocument()
  })

  it('renders nothing when feedback is not configured', () => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', '')
    const { container } = render(<MissingPromptSlot pageId="updates" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing when when={false}', () => {
    const { container } = render(<MissingPromptSlot pageId="updates" when={false} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing when shown within 30 days', () => {
    store.set(
      FEEDBACK_PROMPTS_KEY,
      JSON.stringify({
        missing: { seeds: [], dismissals: 0, pausedUntil: 0, lastShown: Date.now() - 1000 },
      })
    )
    const { container } = render(<MissingPromptSlot pageId="updates" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('re-checks eligibility when when goes true, false, true', async () => {
    const { rerender, container } = render(<MissingPromptSlot pageId="history" when />)
    await screen.findByRole('region', { name: PROMPT })
    rerender(<MissingPromptSlot pageId="history" when={false} />)
    expect(container).toBeEmptyDOMElement()
    rerender(<MissingPromptSlot pageId="history" when />)
    expect(container).toBeEmptyDOMElement()
    expect(JSON.parse(store.get(FEEDBACK_PROMPTS_KEY)!).missing.lastShown).toBeGreaterThan(0)
  })

  it('shows again when when returns to true and nothing was recorded', async () => {
    const { rerender } = render(<MissingPromptSlot pageId="history" when={false} />)
    rerender(<MissingPromptSlot pageId="history" when />)
    expect(await screen.findByRole('region', { name: PROMPT })).toBeInTheDocument()
  })

  it('shows a placeholder with the same box classes as the loaded prompt', async () => {
    vi.resetModules()
    vi.doMock('@/components/MissingPrompt', () => new Promise(() => {}))
    const { default: Slot } = await import('@/components/MissingPromptSlot')
    const { container } = render(<Slot pageId="updates" />)
    const placeholder = container.firstElementChild as HTMLElement
    expect(placeholder.className).toBe(PROMPT_CARD_CLASSES)
    expect(placeholder.firstElementChild!.className).toBe(PROMPT_INNER_HEIGHT)
    vi.doUnmock('@/components/MissingPrompt')
  })

  it('prerenders /updates and /history without the prompt', () => {
    expect(renderToString(<Updates />)).not.toMatch(/What(&#x27;|')s missing/)
    history.count = 5
    expect(renderToString(<History />)).not.toMatch(/What(&#x27;|')s missing/)
  })

  it('hydrates over server HTML without warnings, then shows the prompt', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const el = document.createElement('div')
    el.innerHTML = renderToString(<MissingPromptSlot pageId="updates" />)
    document.body.appendChild(el)
    await act(async () => {
      hydrateRoot(el, <MissingPromptSlot pageId="updates" />)
    })
    expect(await screen.findByRole('region', { name: PROMPT })).toBeInTheDocument()
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
    el.remove()
  })

  it('hides again when when flips to false', async () => {
    const { rerender, container } = render(<MissingPromptSlot pageId="history" when />)
    await screen.findByRole('region', { name: PROMPT })
    rerender(<MissingPromptSlot pageId="history" when={false} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('leaves nothing visible when the chunk fails to load', async () => {
    vi.resetModules()
    vi.doMock('@/components/MissingPrompt', () => {
      throw new Error('chunk failed')
    })
    const { default: Slot } = await import('@/components/MissingPromptSlot')
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(<Slot pageId="updates" />)
    await waitFor(() => expect(container).toBeEmptyDOMElement())
    error.mockRestore()
    vi.doUnmock('@/components/MissingPrompt')
  })

  it('History shows no prompt with 2 entries', async () => {
    history.count = 2
    render(<History />)
    expect(await screen.findAllByText(/0 movements/)).toHaveLength(2)
    expect(screen.queryByRole('region', { name: PROMPT })).not.toBeInTheDocument()
  })

  it('History shows the prompt with 3 entries', async () => {
    history.count = 3
    render(<History />)
    expect(await screen.findByRole('region', { name: PROMPT })).toBeInTheDocument()
  })
})
