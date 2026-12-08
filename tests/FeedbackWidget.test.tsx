import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeedbackWidget } from '@/components/FeedbackWidget'

const ENDPOINT = 'https://projektor.example.com/api/feedback/submit'
const TOKEN = 'fs_test_token'

describe('FeedbackWidget', () => {
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', TOKEN)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('renders nothing when feedback is disabled', () => {
    vi.unstubAllEnvs()
    const { container } = render(<FeedbackWidget sourceUrl="https://ironvolume.com/x" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders both thumbs when enabled', () => {
    render(<FeedbackWidget sourceUrl="https://ironvolume.com/x" />)
    expect(screen.getByLabelText(/rate this workout up/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/rate this workout down/i)).toBeInTheDocument()
  })

  it('clicking thumbs-up posts rating 1', async () => {
    render(<FeedbackWidget sourceUrl="https://ironvolume.com/x" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))

    expect(fetch).toHaveBeenCalledTimes(1)
    const [, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    const body = JSON.parse(init.body)
    expect(body.rating).toBe(1)

    await waitFor(() => expect(screen.getByText(/thanks/i)).toBeInTheDocument())
  })

  it('clicking thumbs-down posts rating -1', async () => {
    render(<FeedbackWidget sourceUrl="https://ironvolume.com/x" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))

    expect(fetch).toHaveBeenCalledTimes(1)
    const [, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    const body = JSON.parse(init.body)
    expect(body.rating).toBe(-1)

    await waitFor(() => expect(screen.getByText(/thanks/i)).toBeInTheDocument())
  })

  it('expands a comment box after rating and sends a body-only follow-up', async () => {
    render(<FeedbackWidget sourceUrl="https://ironvolume.com/x" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))
    await waitFor(() => expect(screen.getByText(/thanks/i)).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: /add a comment/i }))
    const textarea = screen.getByRole('textbox')
    await user.type(textarea, 'Great pump!')
    await user.click(screen.getByRole('button', { name: /send/i }))

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    const [, secondInit] = (fetch as ReturnType<typeof vi.fn>).mock.calls[1]
    const secondBody = JSON.parse(secondInit.body)
    expect(secondBody.body).toBe('Great pump!')
    expect(secondBody.rating).toBe(1)
    expect(secondBody.ratingScale).toBe('thumbs')

    await waitFor(() => expect(screen.getByText(/sent/i)).toBeInTheDocument())
  })

  it('shows an inline error with retry when the rating fails, then recovers', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('network error'))
      .mockResolvedValue(new Response(null, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)
    render(<FeedbackWidget sourceUrl="https://ironvolume.com/x" />)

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
    render(<FeedbackWidget sourceUrl="https://ironvolume.com/x" />)
    await user.click(screen.getByLabelText(/rate this workout down/i))
    await user.click(await screen.findByRole('button', { name: /add a comment/i }))
    await user.type(screen.getByRole('textbox'), 'Too long')
    await user.click(screen.getByRole('button', { name: /send/i }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveValue('Too long')
    await user.click(screen.getByRole('button', { name: /retry/i }))

    expect(await screen.findByRole('status')).toHaveTextContent(/sent/i)
    const body = JSON.parse(fetchMock.mock.calls[2][1].body)
    expect(body).toMatchObject({ body: 'Too long', rating: -1, ratingScale: 'thumbs' })
  })

  it('starts idle again for a fresh mount after a prior instance was rated (key-remount semantics)', async () => {
    const { unmount } = render(<FeedbackWidget key="seed-1" sourceUrl="https://ironvolume.com/x" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))
    await waitFor(() => expect(screen.getByText(/thanks/i)).toBeInTheDocument())
    unmount()

    render(<FeedbackWidget key="seed-2" sourceUrl="https://ironvolume.com/x" />)

    expect(screen.getByLabelText(/rate this workout up/i)).toBeInTheDocument()
  })

  describe('comment-only mode', () => {
    it('renders a comment box directly, with no rating thumbs', () => {
      render(<FeedbackWidget mode="comment-only" sourceUrl="https://ironvolume.com/feedback" />)
      expect(screen.getByRole('textbox')).toBeInTheDocument()
      expect(screen.queryByLabelText(/rate this workout up/i)).not.toBeInTheDocument()
      expect(screen.queryByLabelText(/rate this workout down/i)).not.toBeInTheDocument()
    })

    it('sends a body-only post with no rating field', async () => {
      render(<FeedbackWidget mode="comment-only" sourceUrl="https://ironvolume.com/feedback" />)

      await user.type(screen.getByRole('textbox'), 'Love the hyrox generator!')
      await user.click(screen.getByRole('button', { name: /send/i }))

      await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1))
      const [, init] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0]
      const body = JSON.parse(init.body)
      expect(body.body).toBe('Love the hyrox generator!')
      expect(body).not.toHaveProperty('rating')

      await waitFor(() => expect(screen.getByText(/sent/i)).toBeInTheDocument())
    })
  })
})
