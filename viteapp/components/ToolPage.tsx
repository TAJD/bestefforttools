import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Page container for tool pages. App.tsx already renders the <main> landmark,
 * so this is a plain div. The arbitrary variants style the explainer, FAQ and
 * related-links blocks that pages render as direct children, without reaching
 * into the tool itself (which sits one level down in its own wrapper).
 */
const PROSE = [
  '[&>section>h2]:mb-3 [&>section>h2]:text-xl [&>section>h2]:font-semibold',
  '[&>section>p]:mb-3 [&>section>p]:text-sm [&>section>p]:leading-relaxed',
  '[&>section>p:last-child]:mb-0 [&>p]:leading-relaxed',
  '[&>nav>h2]:mb-3 [&>nav>h2]:text-xl [&>nav>h2]:font-semibold',
  '[&>nav_ul]:ml-5 [&>nav_ul]:list-disc [&>nav_ul]:space-y-1 [&>nav_ul]:text-sm',
  '[&>nav_a]:underline [&>nav_a]:underline-offset-2',
].join(' ')

interface ToolPageProps {
  children: ReactNode
  wide?: boolean
  className?: string
}

export function ToolPage({ children, wide = false, className }: ToolPageProps) {
  return (
    <div
      className={cn(
        'mx-auto max-w-[95%] space-y-8 py-8 text-fg',
        wide ? 'sm:max-w-4xl' : 'sm:max-w-2xl',
        PROSE,
        className
      )}
    >
      {children}
    </div>
  )
}
