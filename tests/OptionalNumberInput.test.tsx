import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { OptionalNumberInput } from '@/components/OptionalNumberInput'

const setup = (value: number | undefined = undefined) => {
  const onChange = vi.fn()
  render(<OptionalNumberInput value={value} onChange={onChange} min={20} max={300} />)
  return { input: screen.getByRole('spinbutton'), onChange }
}

describe('OptionalNumberInput', () => {
  it('saves in-range values as they are typed', () => {
    const { input, onChange } = setup()
    fireEvent.change(input, { target: { value: '78' } })
    expect(onChange).toHaveBeenLastCalledWith(78)
  })

  it('never saves a negative or out-of-range value, and clamps it on blur', () => {
    const { input, onChange } = setup(70)
    fireEvent.change(input, { target: { value: '-5' } })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.blur(input)
    expect(onChange).toHaveBeenLastCalledWith(20)
    expect(input).toHaveValue(20)
  })

  it('lets partial input through without saving it', () => {
    const { input, onChange } = setup()
    fireEvent.change(input, { target: { value: '5' } })
    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue(5)
  })

  it('clears the value when emptied', () => {
    const { input, onChange } = setup(70)
    fireEvent.change(input, { target: { value: '' } })
    expect(onChange).toHaveBeenLastCalledWith(undefined)
  })
})
