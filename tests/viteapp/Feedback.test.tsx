import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderToString } from 'react-dom/server'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { Feedback } from '@/viteapp/pages/Feedback'

const ENDPOINT = 'https://projektor.example.com/api/feedback/submit'

function enable(fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))) {
  vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
  vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
  vi.stubGlobal('fetch', fetchImpl)
  return fetchImpl
}

const sentPayload = (f: ReturnType<typeof vi.fn>, call = 0) =>
  JSON.parse(f.mock.calls[call][1].body)

describe('Feedback', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('prerenders the form when feedback is enabled', () => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
    const html = renderToString(<Feedback />)
    expect(html).toContain('<textarea')
    expect(html.match(/type="radio"/g)).toHaveLength(4)
    expect(html).toContain('name="hp_contact_url"')
    expect(html).not.toContain('name="website"')
    expect(html).toContain('type="submit"')
    expect(html).toContain('Send')
    expect(html).toContain('mailto:feedback@ironvolume.com')
  })

  it('prerenders only the mailto link when feedback is disabled', () => {
    const html = renderToString(<Feedback />)
    expect(html).not.toContain('<textarea')
    expect(html).toContain('mailto:feedback@ironvolume.com')
    expect(html).not.toContain('Prefer your email app?')
  })

  it('links to the feedback mailto address', () => {
    render(<Feedback />)
    expect(screen.getByRole('link', { name: 'Email feedback' })).toHaveAttribute(
      'href',
      'mailto:feedback@ironvolume.com'
    )
  })

  it('sends a typed report with the page source and no submitter label', async () => {
    const setItem = vi.spyOn(localStorage, 'setItem')
    const f = enable()
    render(<Feedback />)
    await userEvent.click(screen.getByRole('radio', { name: 'Bug' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'hi')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(f).toHaveBeenCalledTimes(1))
    const payload = sentPayload(f)
    expect(payload.body).toBe('[gen:feedback-page][vp:desktop][trigger:page][type:bug] hi')
    expect(payload.sourceUrl).toBe('https://www.ironvolume.com/feedback')
    expect('submitterLabel' in payload).toBe(false)
    expect(await screen.findByRole('status')).toHaveTextContent('Sent, thanks!')
    const link = screen.getByRole('link', { name: /see what's new/i })
    expect(link).toHaveAttribute('href', '/updates')
    expect(link).not.toHaveAttribute('target')
    expect(link).toHaveClass('min-h-[44px]')
    expect(screen.queryByRole('button', { name: 'Send' })).toBeNull()
    expect(setItem).not.toHaveBeenCalled()
  })

  it('omits the type tag when no type is chosen and updates the placeholder by type', async () => {
    const f = enable()
    render(<Feedback />)
    const box = screen.getByRole('textbox', { name: 'Your message' })
    expect(box).toHaveAttribute('placeholder', 'Tell us anything.')
    await userEvent.click(screen.getByRole('radio', { name: 'Idea' }))
    expect(box).toHaveAttribute('placeholder', 'What would make Iron Volume better?')
    await userEvent.type(box, 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(f).toHaveBeenCalled())
    expect(sentPayload(f).body).toContain('[type:idea]')
  })

  it('does not tag a type when none was picked', async () => {
    const f = enable()
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'yo')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(f).toHaveBeenCalled())
    expect(sentPayload(f).body).not.toContain('[type:')
  })

  it('does not send an empty message', async () => {
    const f = enable()
    render(<Feedback />)
    const send = screen.getByRole('button', { name: 'Send' })
    expect(send).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(send)
    expect(f).not.toHaveBeenCalled()
  })

  it('sends only once on a double click', async () => {
    const f = enable(vi.fn().mockImplementation(() => new Promise(() => {})))
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'hi')
    const send = screen.getByRole('button', { name: 'Send' })
    fireEvent.click(send)
    fireEvent.click(send)
    expect(f).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('button', { name: 'Sending…' })).toBeInTheDocument()
  })

  it('skips the request but looks successful when the honeypot is filled', async () => {
    const f = enable()
    const { container } = render(<Feedback />)
    const trap = container.querySelector('input[name="hp_contact_url"]') as HTMLInputElement
    expect(trap).toHaveAttribute('tabindex', '-1')
    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(screen.getAllByRole('textbox')).toHaveLength(1)
    fireEvent.change(trap, { target: { value: 'spam' } })
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'hi')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Sent, thanks!')
    expect(f).not.toHaveBeenCalled()
  })

  it('keeps the message and offers a working retry after a failure', async () => {
    const f = enable(vi.fn().mockRejectedValueOnce(new Error('boom')))
    f.mockResolvedValue(new Response(null, { status: 201 }))
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'keep me')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent("Couldn't send. Your message is still here.")
    expect(alert.closest('[aria-live]')).toBeNull()
    expect(screen.getByRole('textbox', { name: 'Your message' })).toHaveValue('keep me')
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Sent, thanks!')
    expect(f).toHaveBeenCalledTimes(2)
  })

  it('moves focus to Retry on failure and to the success message on success', async () => {
    const f = enable(vi.fn().mockResolvedValue(new Response(null, { status: 500 })))
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    const retry = await screen.findByRole('button', { name: 'Retry' })
    await waitFor(() => expect(retry).toHaveFocus())
    f.mockResolvedValue(new Response(null, { status: 201 }))
    await userEvent.click(retry)
    const status = await screen.findByRole('status')
    expect(status).toHaveFocus()
  })

  it('does not steal focus on success when the user moved it elsewhere', async () => {
    let resolve!: (r: Response) => void
    enable(vi.fn().mockReturnValue(new Promise<Response>((r) => (resolve = r))))
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    const outside = screen.getByRole('link', { name: 'Email feedback' })
    outside.focus()
    resolve(new Response(null, { status: 201 }))
    const status = await screen.findByRole('status')
    expect(status).not.toHaveFocus()
    expect(outside).toHaveFocus()
  })

  it('announces a second failure again and keeps Retry disabled for an empty message', async () => {
    enable(vi.fn().mockResolvedValue(new Response(null, { status: 500 })))
    render(<Feedback />)
    const box = screen.getByRole('textbox', { name: 'Your message' })
    await userEvent.type(box, 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    const first = await screen.findByRole('alert')
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.getByRole('alert')).not.toBe(first))
    expect(screen.getByRole('alert')).toHaveTextContent("Couldn't send")
    await userEvent.clear(box)
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveAttribute('aria-disabled', 'true')
    expect(fetch).toHaveBeenCalledTimes(2)
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('lets a selected type be cleared by clicking it again', async () => {
    const f = enable()
    render(<Feedback />)
    const bug = screen.getByRole('radio', { name: 'Bug' })
    await userEvent.click(bug)
    expect(bug).toBeChecked()
    await userEvent.click(bug)
    expect(bug).not.toBeChecked()
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(f).toHaveBeenCalled())
    expect(sentPayload(f).body).not.toContain('[type:')
  })

  it('never logs to the console', async () => {
    const spies = (['log', 'debug', 'warn', 'error'] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation(() => {})
    )
    enable()
    render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByRole('status')
    spies.forEach((s) => expect(s).not.toHaveBeenCalled())
  })

  it('has no axe violations', async () => {
    enable()
    const { container } = render(<Feedback />)
    await waitFor(async () => expect((await axe(container)).violations).toEqual([]))
  })

  it('has no axe violations in the success state', async () => {
    enable()
    const { container } = render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByRole('link', { name: /see what's new/i })
    await waitFor(async () => expect((await axe(container)).violations).toEqual([]))
  })

  it('has no axe violations in the failure state', async () => {
    enable(vi.fn().mockResolvedValue(new Response(null, { status: 500 })))
    const { container } = render(<Feedback />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Your message' }), 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByRole('alert')
    await waitFor(async () => expect((await axe(container)).violations).toEqual([]))
  })
})
