import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const OPTION_CARD =
  'flex min-h-[44px] cursor-pointer items-start gap-3 border-2 border-ink p-2 text-fg has-[:checked]:bg-ink has-[:checked]:text-bone dark:border-bone dark:has-[:checked]:bg-lime dark:has-[:checked]:text-ink'

export const OPTION_CHECKBOX =
  'mt-1 h-4 w-4 accent-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink dark:accent-lime dark:focus-visible:outline-lime'

export const FIELD_LABEL =
  'mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted'

export const LINK_LIST = '[&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center'

interface ToolPanelProps {
  title: string
  children: ReactNode
  className?: string
  id?: string
}

export function ToolPanel({ title, children, className, id }: ToolPanelProps) {
  const autoId = useId()
  const headingId = id ?? `${autoId}-heading`
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'border-2 border-ink bg-surface-2 p-5 dark:border-bone dark:bg-ink-2',
        className
      )}
    >
      <h2
        id={headingId}
        className="mb-4 font-mono text-xs font-bold uppercase tracking-widest text-fg"
      >
        {title}
      </h2>
      {children}
    </section>
  )
}
