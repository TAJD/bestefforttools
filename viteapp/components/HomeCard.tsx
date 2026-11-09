import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/components/Link'
import { NavigationItem } from '@/types/navigation'

export const HomeCard = ({ href, label, description }: NavigationItem) => {
  if (!description || href === '/') return null

  return (
    <Link
      href={href}
      className="group relative block h-full bg-bone p-5 no-underline transition-colors hover:bg-ink hover:text-bone dark:bg-ink dark:hover:bg-lime dark:hover:text-ink sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="mb-1 font-display text-2xl tracking-wide sm:text-3xl">{label}</h3>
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
