import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderToString } from 'react-dom/server'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { Feedback } from '@/viteapp/pages/Feedback'

const CONSENT =
  "We'll use this address only to reply to this message. It's stored with your feedback, never added to a mailing list, and we'll delete it if you ask in your reply."

function enable() {
  vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', 'https://projektor.example.com/api/feedback/submit')
  vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
  const f = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
  vi.stubGlobal('fetch', f)
  return f
}

const payloadOf = (f: ReturnType<typeof vi.fn>) => JSON.parse(f.mock.calls[0][1].body)
const tick = () => userEvent.click(screen.getByRole('checkbox', { name: 'Email me a reply' }))

describe('Feedback reply email', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('prerenders the checkbox but no email input', () => {
    enable()
    const html = renderToString(<Feedback />)
    expect(html).toContain('Email me a reply')
    expect(html).not.toContain('type="email"')
    expect(html).toContain('type="checkbox"')
    expect(html).toContain('type="submit"')
  })

  it('links the error to the input and clears it when the value changes', async () => {
    enable()
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'hi')
    await tick()
    await userEvent.type(screen.getByLabelText('Your email'), 'nope')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    const input = screen.getByLabelText('Your email')
    expect(input).toHaveAccessibleDescription(
      expect.stringContaining('Enter an email like name@example.com')
    )
    expect(input).toHaveAccessibleDescription(expect.stringContaining('only to reply'))
    await waitFor(async () =>
      expect((await axe(document.body.firstElementChild as Element)).violations).toEqual([])
    )
    await userEvent.type(input, 'x')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByText(/Enter an email like/)).toBeNull()
  })

  it('never logs the address to the console', async () => {
    enable()
    const spies = (['log', 'debug', 'warn', 'error'] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation(() => {})
    )
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'hi')
    await tick()
    await userEvent.type(screen.getByLabelText('Your email'), 'a@b.co')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByRole('status')
    spies.forEach((s) => expect(s).not.toHaveBeenCalled())
  })

  it('shows the email field with consent text only when ticked', async () => {
    enable()
    render(<Feedback />)
    expect(screen.queryByLabelText('Your email')).toBeNull()
    await tick()
    const input = screen.getByLabelText('Your email')
    expect(input).toHaveAttribute('type', 'email')
    expect(input).toHaveAttribute('inputmode', 'email')
    expect(input).toHaveAttribute('autocomplete', 'email')
    expect(input).toHaveAttribute('maxlength', '200')
    expect(input).toHaveAccessibleDescription(CONSENT)
  })

  it('sends the trimmed address only as submitterLabel', async () => {
    const f = enable()
    const setItem = vi.spyOn(localStorage, 'setItem')
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'hi')
    await tick()
    await userEvent.type(screen.getByLabelText('Your email'), ' a@b.co ')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(f).toHaveBeenCalledTimes(1))
    const payload = payloadOf(f)
    expect(payload.submitterLabel).toBe('a@b.co')
    expect(payload.body).not.toContain('a@b.co')
    expect(payload.sourceUrl).not.toContain('a@b.co')
    expect(f.mock.calls[0][0]).not.toContain('a@b.co')
    expect(setItem).not.toHaveBeenCalled()
  })

  it('drops a typed address when the box is unticked again', async () => {
    const f = enable()
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'hi')
    await tick()
    await userEvent.type(screen.getByLabelText('Your email'), 'a@b.co')
    await tick()
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(f).toHaveBeenCalledTimes(1))
    expect('submitterLabel' in payloadOf(f)).toBe(false)
  })

  it.each(['', 'nope', 'a@b', 'a@@b.co', 'a b@c.co'])(
    'blocks send and explains for invalid email %j',
    async (value) => {
      const f = enable()
      render(<Feedback />)
      await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'hi')
      await tick()
      if (value) await userEvent.type(screen.getByLabelText('Your email'), value)
      await userEvent.click(screen.getByRole('button', { name: 'Send' }))
      expect(f).not.toHaveBeenCalled()
      const input = screen.getByLabelText('Your email')
      expect(input).toHaveAttribute('aria-invalid', 'true')
      expect(input).toHaveFocus()
      expect(
        screen.getByText('Enter an email like name@example.com, or untick Email me a reply.')
      ).toBeInTheDocument()
    }
  )

  it('has no axe violations ticked and unticked', async () => {
    enable()
    const { container } = render(<Feedback />)
    await waitFor(async () => expect((await axe(container)).violations).toEqual([]))
    await tick()
    await waitFor(async () => expect((await axe(container)).violations).toEqual([]))
  })
})
