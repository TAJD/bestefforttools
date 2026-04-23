import * as React from 'react'

import { cn } from '@/lib/utils'

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[80px] w-full border-2 border-ink bg-transparent px-3 py-2 font-mono text-sm text-fg placeholder:text-fg-muted focus:outline-none focus:ring-2 focus:ring-lime focus:ring-offset-2 focus:ring-offset-bone disabled:cursor-not-allowed disabled:opacity-50 dark:border-bone dark:focus:ring-offset-ink',
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = 'Textarea'

export { Textarea }
