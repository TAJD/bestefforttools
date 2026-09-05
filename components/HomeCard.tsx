'use client'

import Link from '@/components/Link'
import { ArrowUpRight } from 'lucide-react'

import { NavigationItem } from '@/types/navigation'

export const HomeCard = ({ href, label, description }: NavigationItem) => {
  if (!description || href === '/') return null

  return (
    <Link
      href={href}
      prefetch={false}
      className="group relative block border-ink bg-bone p-8 no-underline transition-colors hover:bg-ink hover:text-bone dark:border-bone dark:bg-ink dark:hover:bg-lime dark:hover:text-ink sm:border-b-2 sm:border-r-2 sm:last:border-r-2 sm:[&:nth-child(2n)]:border-r-0 sm:[&:nth-last-child(-n+2)]:border-b-0"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-fg-muted group-hover:text-bone/70 dark:group-hover:text-ink/70">
            / Tool
          </div>
          <h3 className="mb-2 font-display text-3xl tracking-wide">{label}</h3>
          <p className="max-w-md text-sm leading-relaxed opacity-80">{description}</p>
        </div>
        <ArrowUpRight
          className="h-6 w-6 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </div>
    </Link>
  )
}
