import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { axe } from 'vitest-axe'
import { FeedbackWidget } from '@/components/FeedbackWidget'

const ENDPOINT = 'https://projektor.example.com/api/feedback/submit'
const TOKEN = 'fs_test_token'
const PREFIX = '[gen:test-gen][vp:desktop][trigger:result]'

const sentBody = (n: number) =>
  JSON.parse((fetch as ReturnType<typeof vi.fn>).mock.calls[n][1].body)

describe('FeedbackWidget', () => {
  let user: ReturnType<typeof userEvent.setup>
  const originalMatchMedia = window.matchMedia
  const originalScrollIntoView = Element.prototype.scrollIntoView

  beforeEach(() => {
    user = userEvent.setup()
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', TOKEN)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
  })

  afterEach(() => {
    window.matchMedia = originalMatchMedia
    Element.prototype.scrollIntoView = originalScrollIntoView
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('renders nothing when feedback is disabled', () => {
    vi.unstubAllEnvs()
    const { container } = render(
      <FeedbackWidget generatorId="test-gen" sourceUrl="https://ironvolume.com/x" />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders both thumbs when enabled', () => {
    render(<FeedbackWidget generatorId="test-gen" sourceUrl="https://ironvolume.com/x" />)
    expect(screen.getByLabelText(/rate this workout up/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/rate this workout down/i)).toBeInTheDocument()
  })

  it('clicking thumbs-up posts rating 1 with a context prefix and no free text', async () => {
    render(<FeedbackWidget generatorId="test-gen" sourceUrl="https://ironvolume.com/x" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))

    expect(fetch).toHaveBeenCalledTimes(1)
    const body = sentBody(0)
    expect(body.rating).toBe(1)
    expect(body.body).toBe(PREFIX)

    await waitFor(() => expect(screen.getByText(/thanks/i)).toBeInTheDocument())
  })

  it('clicking thumbs-down posts rating -1', async () => {
    render(<FeedbackWidget generatorId="test-gen" sourceUrl="https://ironvolume.com/x" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(sentBody(0).rating).toBe(-1)

    await waitFor(() => expect(screen.getByText(/thanks/i)).toBeInTheDocument())
  })

  it('offers a "What worked?" comment after thumbs-up and sends a prefixed follow-up', async () => {
    render(<FeedbackWidget generatorId="test-gen" sourceUrl="https://ironvolume.com/x" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))
    await waitFor(() => expect(screen.getByText(/thanks/i)).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /what worked/i }))
    const textarea = await screen.findByRole('textbox')
    await user.type(textarea, 'Great pump!')
    await user.click(screen.getByRole('button', { name: /send/i }))

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    const secondBody = sentBody(1)
    expect(secondBody.body).toBe(`${PREFIX} Great pump!`)
    expect(secondBody).not.toHaveProperty('rating')
    expect(secondBody).not.toHaveProperty('ratingScale')

    await waitFor(() => expect(screen.getByText(/sent/i)).toBeInTheDocument())
  })

  it('shows an inline error with retry when the rating fails, then recovers', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('network error'))
      .mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    render(<FeedbackWidget generatorId="test-gen" sourceUrl="https://ironvolume.com/x" />)

    await user.click(screen.getByLabelText(/rate this workout up/i))

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn.t send/i)
    await user.click(screen.getByRole('button', { name: /retry/i }))

    expect(await screen.findByRole('status')).toHaveTextContent(/thanks/i)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('shows an inline error with retry when the comment fails, keeping the text', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 201 }))
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    render(<FeedbackWidget generatorId="test-gen" sourceUrl="https://ironvolume.com/x" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await user.type(await screen.findByRole('textbox'), 'Too long')
    await user.click(screen.getByRole('button', { name: /send/i }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveValue('Too long')
    await user.click(screen.getByRole('button', { name: /retry/i }))

    expect(await screen.findByRole('status')).toHaveTextContent(/sent/i)
    const body = JSON.parse(fetchMock.mock.calls[2][1].body)
    expect(body).toMatchObject({ body: `${PREFIX} Too long` })
    expect(body).not.toHaveProperty('rating')
  })

  it('starts idle again for a fresh mount after a prior instance was rated (key-remount semantics)', async () => {
    const { unmount } = render(
      <FeedbackWidget key="seed-1" generatorId="test-gen" sourceUrl="https://ironvolume.com/x" />
    )
    await user.click(screen.getByLabelText(/rate this workout up/i))
    await waitFor(() => expect(screen.getByText(/thanks/i)).toBeInTheDocument())
    unmount()

    render(
      <FeedbackWidget key="seed-2" generatorId="test-gen" sourceUrl="https://ironvolume.com/x" />
    )

    expect(screen.getByLabelText(/rate this workout up/i)).toBeInTheDocument()
  })

  it('uses the mobile viewport, trigger and custom label in the prefix', async () => {
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: q === '(max-width: 767px)',
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    render(<FeedbackWidget generatorId="hyrox-wod" trigger="completed" label="Rate today's WOD" />)
    expect(screen.getByText("Rate today's WOD")).toBeInTheDocument()
    await user.click(screen.getByLabelText("Rate today's WOD up"))
    expect(sentBody(0).body).toBe('[gen:hyrox-wod][vp:mobile][trigger:completed]')
  })

  it('thumbs-down shows reason chips and the comment box together; reasons go in the prefix', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    const group = await screen.findByRole('group', { name: /what went wrong/i })
    expect(group.tagName).toBe('FIELDSET')
    expect(screen.queryByRole('button', { name: /continue/i })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Too hard' }))
    await user.click(screen.getByRole('button', { name: 'Too long' }))
    expect(screen.getByRole('button', { name: 'Too hard' })).toHaveAttribute('aria-pressed', 'true')
    const textarea = screen.getByRole('textbox')
    await user.type(textarea, 'legs dead')
    await user.click(screen.getByRole('button', { name: /send/i }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    expect(sentBody(1).body).toBe(`${PREFIX}[reason:too-hard,too-long] legs dead`)
  })

  it('sends reasons alone as a follow-up without a rating', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await user.click(await screen.findByRole('button', { name: 'Confusing' }))
    await user.click(screen.getByRole('button', { name: /send/i }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    const body = sentBody(1)
    expect(body.body).toBe(`${PREFIX}[reason:confusing]`)
    expect(body).not.toHaveProperty('rating')
  })

  it('moves focus to the first reason chip after thumbs-down', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    const chip = await screen.findByRole('button', { name: 'Too hard' })
    await waitFor(() => expect(chip).toHaveFocus())
    expect(screen.getByRole('textbox')).not.toHaveFocus()
  })

  it('moves focus to "What worked?" after thumbs-up', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))
    const button = await screen.findByRole('button', { name: /what worked/i })
    await waitFor(() => expect(button).toHaveFocus())
  })

  it('escapes a leading bracket in user text so it cannot read as a tag', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))
    await user.click(await screen.findByRole('button', { name: /what worked/i }))
    await user.type(await screen.findByRole('textbox'), '[[gen:evil] hi')
    await user.click(screen.getByRole('button', { name: /send/i }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    expect(sentBody(1).body).toBe(`${PREFIX} \\[gen:evil] hi`)
  })

  it('prerenders the comment-only textarea on the server', () => {
    const html = renderToString(<FeedbackWidget generatorId="feedback-page" mode="comment-only" />)
    expect(html).toContain('<textarea')
  })

  it('shows short visible chip labels', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    expect(await screen.findByRole('button', { name: 'Wrong kit' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: "Can't do a move" })).toBeInTheDocument()
  })

  it('keeps the payload value for shortened labels', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await user.click(await screen.findByRole('button', { name: 'Wrong kit' }))
    await user.click(screen.getByRole('button', { name: /send/i }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    expect(sentBody(1).body).toBe(`${PREFIX}[reason:wrong-equipment]`)
  })

  it('leaves Send aria-disabled and sends nothing when there is no input', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    const send = await screen.findByRole('button', { name: /send/i })
    expect(send).toHaveAttribute('aria-disabled', 'true')
    await user.click(send)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('sends one POST when thumbs-down is tapped twice', async () => {
    const resolvers: Array<(r: Response) => void> = []
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => new Promise<Response>((res) => resolvers.push(res)))
    )
    render(<FeedbackWidget generatorId="test-gen" />)
    const down = screen.getByLabelText(/rate this workout down/i)
    await user.click(down)
    await user.click(down)
    expect(fetch).toHaveBeenCalledTimes(1)
    resolvers[0](new Response(null, { status: 201 }))
    await screen.findByRole('group', { name: /what went wrong/i })
  })

  it('focuses the Sent status after a rated comment is sent', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await user.type(await screen.findByRole('textbox'), 'meh')
    await user.click(screen.getByRole('button', { name: /send/i }))
    const sent = await screen.findByText(/sent/i)
    await waitFor(() => expect(sent).toHaveFocus())
    const link = screen.getByRole('link', { name: /see what's new/i })
    expect(link).toHaveAttribute('href', '/updates')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveTextContent('(opens in new tab)')
    expect(link).toHaveClass('min-h-[44px]')
    await user.tab()
    expect(link).toHaveFocus()
  })

  it('has no axe violations in the sent state', async () => {
    const { container } = render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await user.type(await screen.findByRole('textbox'), 'meh')
    await user.click(screen.getByRole('button', { name: /send/i }))
    await screen.findByRole('link', { name: /see what's new/i })
    expect((await axe(container)).violations).toEqual([])
  })

  it('scrolls the comment row (textarea and Send) into view smoothly after thumbs-down', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    const group = await screen.findByRole('group', { name: /what went wrong/i })
    await waitFor(() =>
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', behavior: 'smooth' })
    )
    const target = scrollIntoView.mock.contexts.at(-1) as HTMLElement
    expect(target.contains(screen.getByRole('textbox'))).toBe(true)
    expect(target.contains(screen.getByRole('button', { name: /send/i }))).toBe(true)
    expect(target.contains(group)).toBe(false)
  })

  it('scrolls the comment row into view after "What worked?"', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))
    await user.click(await screen.findByRole('button', { name: /what worked/i }))
    const textarea = await screen.findByRole('textbox')
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled())
    const target = scrollIntoView.mock.contexts.at(-1) as HTMLElement
    expect(target.contains(textarea)).toBe(true)
    expect(target.contains(screen.getByRole('button', { name: /send/i }))).toBe(true)
  })

  it('never drops focus to the body while the reason panel loads', async () => {
    const { container } = render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await waitFor(() => expect(screen.queryByLabelText(/rate this workout down/i)).toBeNull())
    expect(document.activeElement).not.toBe(document.body)
    expect(container.contains(document.activeElement)).toBe(true)
    await waitFor(async () =>
      expect(await screen.findByRole('button', { name: 'Too hard' })).toHaveFocus()
    )
  })

  it('uses instant scrolling under reduced motion', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: q === '(prefers-reduced-motion: reduce)',
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await screen.findByRole('group', { name: /what went wrong/i })
    await waitFor(() =>
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', behavior: 'auto' })
    )
  })

  it('does not show reason chips on thumbs-up', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))
    await screen.findByText(/thanks/i)
    expect(screen.queryByRole('group')).not.toBeInTheDocument()
  })

  describe('comment-only mode', () => {
    it('renders a comment box directly, with no rating thumbs', async () => {
      render(
        <FeedbackWidget
          generatorId="feedback-page"
          mode="comment-only"
          sourceUrl="https://ironvolume.com/feedback"
        />
      )
      expect(await screen.findByRole('textbox')).toBeInTheDocument()
      expect(screen.queryByLabelText(/rate this workout up/i)).not.toBeInTheDocument()
      expect(screen.queryByLabelText(/rate this workout down/i)).not.toBeInTheDocument()
    })

    it('keeps focus on Send through pending, failure and retry, then focuses the status', async () => {
      const resolvers: Array<(r: Response) => void> = []
      vi.stubGlobal(
        'fetch',
        vi.fn().mockImplementation(() => new Promise<Response>((res) => resolvers.push(res)))
      )
      render(<FeedbackWidget generatorId="feedback-page" mode="comment-only" />)
      await user.type(await screen.findByRole('textbox'), 'hello')
      const send = screen.getByRole('button', { name: /send/i })
      await user.click(send)
      expect(send).toHaveFocus()
      expect(send).toHaveAttribute('aria-disabled', 'true')

      resolvers[0](new Response(null, { status: 500 }))
      expect(await screen.findByRole('alert')).toBeInTheDocument()
      expect(send).toHaveFocus()

      const retry = screen.getByRole('button', { name: /retry/i })
      await user.click(retry)
      expect(retry).toHaveFocus()
      expect(retry).toHaveTextContent('Sending…')
      expect(retry).toHaveAttribute('aria-disabled', 'true')

      resolvers[1](new Response(null, { status: 201 }))
      const sent = await screen.findByText(/sent/i)
      await waitFor(() => expect(sent).toHaveFocus())
      const link = screen.getByRole('link', { name: /see what's new/i })
      expect(link).toHaveAttribute('href', '/updates')
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      expect(link).toHaveClass('min-h-[44px]')
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      await user.tab()
      expect(link).toHaveFocus()
    })

    it('has no axe violations in the sent state', async () => {
      const { container } = render(
        <FeedbackWidget generatorId="feedback-page" mode="comment-only" />
      )
      await user.type(await screen.findByRole('textbox'), 'hello')
      await user.click(screen.getByRole('button', { name: /send/i }))
      await screen.findByRole('link', { name: /see what's new/i })
      expect((await axe(container)).violations).toEqual([])
    })

    it('makes no request when Send is pressed with an empty comment', async () => {
      render(<FeedbackWidget generatorId="feedback-page" mode="comment-only" />)
      await user.click(await screen.findByRole('button', { name: /send/i }))
      expect(fetch).not.toHaveBeenCalled()
    })

    it('sends a prefixed body-only post with no rating field', async () => {
      render(
        <FeedbackWidget
          generatorId="feedback-page"
          mode="comment-only"
          sourceUrl="https://ironvolume.com/feedback"
        />
      )

      await user.type(await screen.findByRole('textbox'), 'Love the hyrox generator!')
      await user.click(screen.getByRole('button', { name: /send/i }))

      await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1))
      const body = sentBody(0)
      expect(body.body).toBe(
        '[gen:feedback-page][vp:desktop][trigger:result] Love the hyrox generator!'
      )
      expect(body).not.toHaveProperty('rating')

      await waitFor(() => expect(screen.getByText(/sent/i)).toBeInTheDocument())
    })
  })
})
