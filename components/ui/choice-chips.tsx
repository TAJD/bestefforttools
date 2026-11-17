import { useId } from 'react'
import { cn } from '@/lib/utils'
import { FIELD_LABEL } from './tool-panel'

export interface ChoiceOption<T extends string | number> {
  value: T
  label: string
  group?: string
}

interface ChoiceChipsProps<T extends string | number> {
  legend: string
  options: readonly ChoiceOption<T>[]
  value: T
  onChange: (next: T) => void
  hint?: string
  size?: 'default' | 'sm'
  hideLegend?: boolean
  className?: string
}

const CHIP_BASE =
  'inline-flex cursor-pointer items-center justify-center border-2 font-mono font-bold uppercase tracking-widest transition-colors ' +
  'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink dark:has-[:focus-visible]:outline-lime'

const CHIP_IDLE =
  'border-ink bg-transparent text-fg hover:bg-ink hover:text-bone dark:border-bone dark:hover:bg-lime dark:hover:text-ink'

const CHIP_SELECTED = 'border-ink bg-ink text-bone dark:border-lime dark:bg-lime dark:text-ink'

const SIZES = {
  default: 'min-h-[44px] px-3 text-[11px]',
  sm: 'min-h-[44px] px-2 text-[10px] md:min-h-[32px]',
}

const FOCUS_VISIBLE =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink dark:focus-visible:outline-lime'

export function chipClass(selected: boolean, size: keyof typeof SIZES = 'default') {
  return cn(CHIP_BASE, FOCUS_VISIBLE, SIZES[size], selected ? CHIP_SELECTED : CHIP_IDLE)
}

export function ChoiceChips<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  hint,
  size = 'default',
  hideLegend = false,
  className,
}: ChoiceChipsProps<T>) {
  const name = useId()
  const groups = [...new Set(options.map((option) => option.group))]
  return (
    <fieldset className={className}>
      <legend className={hideLegend ? 'sr-only' : FIELD_LABEL}>{legend}</legend>
      <div className="space-y-2">
        {groups.map((group) => (
          <div key={group ?? ''}>
            {group && <p className="mb-1 text-xs text-fg-muted">{group}</p>}
            <div className="flex flex-wrap gap-2">
              {options
                .filter((option) => option.group === group)
                .map((option) => {
                  const selected = option.value === value
                  return (
                    <label
                      key={String(option.value)}
                      className={cn(CHIP_BASE, SIZES[size], selected ? CHIP_SELECTED : CHIP_IDLE)}
                    >
                      <input
                        type="radio"
                        name={name}
                        className="sr-only"
                        checked={selected}
                        onChange={() => onChange(option.value)}
                      />
                      {option.label}
                    </label>
                  )
                })}
            </div>
          </div>
        ))}
      </div>
      {hint && <p className="mt-1 text-xs text-fg-muted">{hint}</p>}
    </fieldset>
  )
}
