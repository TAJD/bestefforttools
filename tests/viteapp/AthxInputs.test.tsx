import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AthxBenchmarkCalculator } from '@/viteapp/pages/AthxBenchmarkCalculator'

const field = (id: string) => document.getElementById(id) as HTMLInputElement

describe('IV-331: ATHX inputs stay editable while typing', () => {
  it('shows run pace as minutes and seconds and lets the user retype the minutes', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const minutes = field('run-pace-min')
    expect(minutes.value).toBe('5')
    expect(field('run-pace-sec').value).toBe('00')

    await user.tripleClick(minutes)
    await user.keyboard('4')
    expect(minutes.value).toBe('4')
    await user.tab()
    expect(minutes.value).toBe('4')
  })

  it('allows clearing the seconds and typing a new value', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const seconds = field('run-pace-sec')

    await user.clear(seconds)
    expect(seconds.value).toBe('')
    await user.type(seconds, '5')
    expect(seconds.value).toBe('5')
    await user.tab()
    expect(seconds.value).toBe('05')
    expect(field('run-pace-min').value).toBe('5')
  })

  it('clamps seconds of 60 or more on blur', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const seconds = field('run-pace-sec')

    await user.clear(seconds)
    await user.type(seconds, '75')
    expect(screen.getByRole('alert')).toHaveTextContent('between 0 and 59')
    await user.tab()
    expect(seconds.value).toBe('59')
  })

  it('clamps run minutes below the 2:00 floor on blur', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const minutes = field('run-pace-min')

    await user.clear(minutes)
    await user.type(minutes, '1')
    await user.tab()
    expect(minutes.value).toBe('2')
  })

  it('lets the user clear and retype a strength field', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const press = field('press-1rm')
    expect(press.value).toBe('')
    await user.type(press, '62.5')
    expect(press.value).toBe('62.5')
    await user.clear(press)
    expect(press.value).toBe('')
  })

  it('lets the user type a new value into a MetCon field', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    await user.click(screen.getByRole('button', { name: /add metcon scores/i }))
    const input = field('box-rate')

    await user.clear(input)
    expect(input.value).toBe('')
    await user.type(input, '1')
    expect(input.value).toBe('1')
    await user.type(input, '3')
    await user.tab()
    expect(input.value).toBe('13')
  })
})
