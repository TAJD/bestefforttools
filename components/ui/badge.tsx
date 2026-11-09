import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center border-2 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 dark:focus-visible:ring-lime',
  {
    variants: {
      variant: {
        default: 'border-ink bg-ink text-bone dark:border-bone dark:bg-lime dark:text-ink',
        secondary: 'border-ink bg-bone text-ink dark:border-bone dark:bg-ink dark:text-bone',
        destructive: 'border-danger bg-danger text-bone',
        outline: 'border-ink bg-transparent text-ink dark:border-bone dark:text-bone',
        accent: 'border-ink bg-lime text-ink dark:border-bone',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
