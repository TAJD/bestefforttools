import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HyroxWodModal } from './HyroxWodModal'

describe('HyroxWodModal — bounded number inputs', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ format: 'amrap', durationMinutes: 12, prescriptions: [] }),
    })
  })

  it('allows clearing a numeric field without snapping to 0, and clamps on blur', async () => {
    const user = userEvent.setup()
    render(<HyroxWodModal isOpen onClose={() => {}} initialFormat="amrap" />)

    const minutesInput = screen.getByLabelText('Total minutes') as HTMLInputElement
    await user.clear(minutesInput)
    expect(minutesInput.value).toBe('')

    await user.tab()
    expect(minutesInput.value).toBe('12')
  })

  it('clamps an out-of-range value to max on blur', async () => {
    const user = userEvent.setup()
    render(<HyroxWodModal isOpen onClose={() => {}} initialFormat="amrap" />)

    const minutesInput = screen.getByLabelText('Total minutes') as HTMLInputElement
    await user.clear(minutesInput)
    await user.type(minutesInput, '999')
    await user.tab()
    expect(minutesInput.value).toBe('60')
  })

  it('disables Generate and shows a reason while a visible field is out of range', async () => {
    const user = userEvent.setup()
    render(<HyroxWodModal isOpen onClose={() => {}} initialFormat="amrap" />)

    const minutesInput = screen.getByLabelText('Total minutes')
    const generateButton = screen.getByRole('button', { name: /generate wod/i })
    expect(generateButton).toBeEnabled()

    await user.clear(minutesInput)
    await user.type(minutesInput, '0')

    expect(generateButton).toBeDisabled()
    expect(screen.getByText('Enter a value between 1 and 60')).toBeInTheDocument()

    await user.tab()
    expect(generateButton).toBeEnabled()
  })

  it('commits an edited value on Enter before submitting, not the stale prior value', async () => {
    const user = userEvent.setup()
    render(<HyroxWodModal isOpen onClose={() => {}} initialFormat="amrap" />)

    const minutesInput = screen.getByLabelText('Total minutes') as HTMLInputElement
    await user.clear(minutesInput)
    await user.type(minutesInput, '45{Enter}')

    const fetchMock = global.fetch as unknown as ReturnType<typeof vi.fn>
    expect(fetchMock).toHaveBeenCalled()
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.durationMinutes).toBe(45)
  })
})
