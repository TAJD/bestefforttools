import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { FeedbackWidget } from '@/components/FeedbackWidget'

const ENDPOINT = 'https://projektor.example.com/api/feedback/submit'
const TOKEN = 'fs_test_token'
const PREFIX = '[gen:test-gen][vp:desktop][trigger:result]'

const sentBody = (n: number) =>
  JSON.parse((fetch as ReturnType<typeof vi.fn>).mock.calls[n][1].body)

describe('FeedbackWidget', () => {
  let user: ReturnType<typeof userEvent.setup>
  const originalMatchMedia = window.matchMedia

  beforeEach(() => {
    user = userEvent.setup()
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', TOKEN)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
  })

  afterEach(() => {
    window.matchMedia = originalMatchMedia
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
    await user.click(await screen.findByRole('button', { name: /continue/i }))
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

  it('thumbs-down shows reason chips, then a focused comment box; reasons go in the prefix', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    const group = await screen.findByRole('group', { name: /what went wrong/i })
    expect(group.tagName).toBe('FIELDSET')
    await user.click(screen.getByRole('button', { name: 'Too hard' }))
    await user.click(screen.getByRole('button', { name: 'Too long' }))
    expect(screen.getByRole('button', { name: 'Too hard' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: /continue/i }))
    const textarea = await screen.findByRole('textbox')
    await waitFor(() => expect(textarea).toHaveFocus())
    await user.type(textarea, 'legs dead')
    await user.click(screen.getByRole('button', { name: /send/i }))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    expect(sentBody(1).body).toBe(`${PREFIX}[reason:too-hard,too-long] legs dead`)
  })

  it('sends reasons alone as a follow-up without a rating', async () => {
    render(<FeedbackWidget generatorId="test-gen" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await user.click(await screen.findByRole('button', { name: 'Confusing' }))
    await user.click(screen.getByRole('button', { name: /continue/i }))
    await user.click(await screen.findByRole('button', { name: /send/i }))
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
