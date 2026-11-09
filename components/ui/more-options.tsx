import { useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MoreOptionsProps {
  children: ReactNode
  /** Labels of settings that differ from their defaults, shown while collapsed. */
  changed?: string[]
  onReset?: () => void
  label?: string
  defaultOpen?: boolean
  className?: string
}

export function MoreOptions({
  children,
  changed = [],
  onReset,
  label = 'More options',
  defaultOpen = false,
  className,
}: MoreOptionsProps) {
  const [open, setOpen] = useState(defaultOpen)
  const regionId = useId()
  const hasChanges = changed.length > 0

  return (
    <div className={cn('border-t-2 border-ink pt-4 dark:border-bone', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={regionId}
          className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink dark:focus-visible:outline-lime"
        >
          <ChevronDown
            className={cn('h-4 w-4 transition-transform', open && 'rotate-180')}
            aria-hidden="true"
          />
          {label}
          {hasChanges && (
            <span className="bg-ink px-1.5 py-0.5 text-[10px] text-bone dark:bg-lime dark:text-ink">
              {changed.length} changed
            </span>
          )}
        </button>
        {hasChanges && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] px-1 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted underline underline-offset-4 hover:text-fg"
          >
            Reset
          </button>
        )}
      </div>
      {!open && hasChanges && <p className="mt-1 text-xs text-fg-muted">{changed.join(' · ')}</p>}
      <div id={regionId} className={open ? 'mt-4' : undefined}>
        {open && children}
      </div>
    </div>
  )
}
