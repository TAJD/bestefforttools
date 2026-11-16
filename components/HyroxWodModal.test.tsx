import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HyroxWodModal } from './HyroxWodModal'
import { generateHyroxWod } from '@/lib/hyroxWodGenerator'

vi.mock('@/lib/hyroxWodGenerator', async () => {
  const actual =
    await vi.importActual<typeof import('@/lib/hyroxWodGenerator')>('@/lib/hyroxWodGenerator')
  return { ...actual, generateHyroxWod: vi.fn() }
})

describe('HyroxWodModal — bounded number inputs', () => {
  beforeEach(() => {
    vi.mocked(generateHyroxWod).mockReturnValue({
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [],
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
    expect(screen.getByText('Enter a whole number between 1 and 60')).toBeInTheDocument()

    await user.tab()
    expect(generateButton).toBeEnabled()
  })

  it('commits an edited value on Enter before submitting, not the stale prior value', async () => {
    const user = userEvent.setup()
    render(<HyroxWodModal isOpen onClose={() => {}} initialFormat="amrap" />)

    const minutesInput = screen.getByLabelText('Total minutes') as HTMLInputElement
    await user.clear(minutesInput)
    await user.type(minutesInput, '45{Enter}')

    expect(generateHyroxWod).toHaveBeenCalled()
    const config = vi.mocked(generateHyroxWod).mock.calls[0][0]
    expect(config.durationMinutes).toBe(45)
  })
})
