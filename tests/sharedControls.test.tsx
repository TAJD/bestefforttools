import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChoiceChips } from '@/components/ui/choice-chips'
import { NumberField } from '@/components/ui/number-field'
import { MoreOptions } from '@/components/ui/more-options'

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
] as const

function Chips() {
  const [value, setValue] = useState<'a' | 'b'>('a')
  return <ChoiceChips legend="Pick one" options={OPTIONS} value={value} onChange={setValue} />
}

describe('ChoiceChips', () => {
  it('is a labelled radio group that moves the selection', async () => {
    const user = userEvent.setup()
    render(<Chips />)

    expect(screen.getByRole('group', { name: 'Pick one' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Alpha' })).toBeChecked()

    await user.click(screen.getByRole('radio', { name: 'Beta' }))
    expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Alpha' })).not.toBeChecked()
  })

  it('gives the selected chip inverted colours that are not overridden by the idle text colour', () => {
    render(<Chips />)
    const selected = screen.getByRole('radio', { name: 'Alpha' }).closest('label')!
    expect(selected.className).toContain('text-bone')
    expect(selected.className).not.toContain('text-fg')
  })
})

describe('NumberField', () => {
  it('can be cleared while typing and clamps on blur', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<NumberField label="Reps" value={5} onChange={onChange} min={1} max={20} />)
    const input = screen.getByLabelText('Reps') as HTMLInputElement

    expect(input).toHaveAttribute('inputmode', 'numeric')
    await user.clear(input)
    expect(input.value).toBe('')

    await user.type(input, '99')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a whole number between 1 and 20')

    await user.tab()
    expect(onChange).toHaveBeenLastCalledWith(20)
    expect(input.value).toBe('20')
  })

  it('uses a decimal keypad for fractional steps and shows custom error text', async () => {
    const user = userEvent.setup()
    render(
      <NumberField
        label="Load"
        value={10}
        onChange={() => {}}
        min={0}
        max={50}
        step={0.5}
        errorText="Too heavy"
      />
    )
    const input = screen.getByLabelText('Load')
    expect(input).toHaveAttribute('inputmode', 'decimal')
    await user.clear(input)
    await user.type(input, '80')
    expect(screen.getByRole('alert')).toHaveTextContent('Too heavy')
  })

  it('follows an external value change such as a reset', () => {
    const { rerender } = render(
      <NumberField label="Reps" value={5} onChange={() => {}} min={1} max={20} />
    )
    rerender(<NumberField label="Reps" value={8} onChange={() => {}} min={1} max={20} />)
    expect((screen.getByLabelText('Reps') as HTMLInputElement).value).toBe('8')
  })
})

describe('MoreOptions', () => {
  it('starts collapsed, summarises changed settings, and reveals them on demand', async () => {
    const user = userEvent.setup()
    const onReset = vi.fn()
    render(
      <MoreOptions changed={['No lunges', 'Opening reps 8']} onReset={onReset}>
        <p>Hidden setting</p>
      </MoreOptions>
    )
    const toggle = screen.getByRole('button', { name: /more options/i })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveTextContent('2 changed')
    expect(screen.getByText('No lunges · Opening reps 8')).toBeInTheDocument()
    expect(screen.queryByText('Hidden setting')).not.toBeInTheDocument()

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Hidden setting')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(onReset).toHaveBeenCalledOnce()
  })

  it('hides the change count and reset when everything is at its default', () => {
    render(
      <MoreOptions label="Advanced settings" defaultOpen onReset={() => {}}>
        <p>Setting</p>
      </MoreOptions>
    )
    expect(screen.getByRole('button', { name: 'Advanced settings' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
    expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument()
  })
})
