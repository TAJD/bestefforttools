import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AthxBenchmarkCalculator } from '@/viteapp/pages/AthxBenchmarkCalculator'

function runPace(): HTMLInputElement {
  return document.getElementById('run-pace') as HTMLInputElement
}

describe('IV-331: ATHX inputs stay editable while typing', () => {
  it('lets the user edit run pace from 300 to 280 by retyping', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const input = runPace()
    expect(input.value).toBe('300')

    await user.tripleClick(input)
    await user.keyboard('2')
    expect(input.value).toBe('2')
    await user.keyboard('80')
    expect(input.value).toBe('280')
    await user.tab()
    expect(input.value).toBe('280')
    expect(screen.getByText('(4:40 min)')).toBeInTheDocument()
  })

  it('allows clearing a field and typing a new in-range value', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const input = runPace()

    await user.clear(input)
    expect(input.value).toBe('')
    await user.type(input, '330')
    await user.tab()
    expect(input.value).toBe('330')
    expect(screen.getByText('(5:30 min)')).toBeInTheDocument()
  })

  it('accepts mm:ss entry and rejects seconds of 60 or more', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const input = runPace()

    await user.clear(input)
    await user.type(input, '4:30')
    await user.tab()
    expect(input.value).toBe('270')

    await user.clear(input)
    await user.type(input, '1:75')
    await user.tab()
    expect(input.value).toBe('270')
  })

  it('clamps an out-of-range value on blur', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const input = runPace()

    await user.clear(input)
    await user.type(input, '50')
    await user.tab()
    expect(input.value).toBe('120')
  })

  it('lets the user type a new value into a MetCon field', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    await user.click(screen.getByRole('button', { name: /add metcon scores/i }))
    const input = document.getElementById('box-rate') as HTMLInputElement

    await user.clear(input)
    expect(input.value).toBe('')
    await user.type(input, '1')
    expect(input.value).toBe('1')
    await user.type(input, '3')
    await user.tab()
    expect(input.value).toBe('13')
  })
})
