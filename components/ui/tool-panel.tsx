import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const FIELD_LABEL =
  'mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted'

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
