import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-widest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink dark:focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-bone dark:focus-visible:ring-offset-ink disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'border-2 border-ink bg-ink text-bone shadow-brutal hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-brutal-lg active:translate-x-0 active:translate-y-0 active:shadow-brutal dark:border-bone dark:bg-lime dark:text-ink',
        destructive:
          'border-2 border-danger bg-danger text-bone hover:bg-bone hover:text-danger-text',
        outline:
          'border-2 border-ink bg-transparent text-ink hover:bg-ink hover:text-bone dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink',
        secondary:
          'border-2 border-ink bg-bone text-ink hover:bg-ink hover:text-bone dark:border-bone dark:bg-ink-2 dark:text-bone dark:hover:bg-lime dark:hover:text-ink',
        ghost:
          'bg-transparent text-ink hover:bg-ink hover:text-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink',
        link: 'text-ink underline decoration-2 underline-offset-4 hover:text-brand dark:text-bone',
        solid:
          'rounded-none bg-ink text-bone hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 dark:focus-visible:ring-lime',
      },
      size: {
        default: 'h-11 px-4 py-2',
        sm: 'h-11 px-3 text-[10px] md:h-8',
        lg: 'h-12 px-6 text-sm',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
