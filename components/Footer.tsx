import React from 'react'
import Link from '@/components/Link'

interface FooterProps {
  /** Additional CSS classes to apply to the footer */
  className?: string
}

/**
 * Comprehensive footer component with sitemap links, social media, and company branding.
 * Designed for SEO and user navigation.
 */
export const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  const currentYear = new Date().getFullYear()

  const footerSections = [
    {
      title: 'Tools',
      links: [
        { label: 'Workout Generator', href: '/workout-generator' },
        { label: 'HYROX Training', href: '/hyrox-workout-generator' },
        { label: 'HYROX Pacing Calculator', href: '/hyrox-pacing-calculator' },
        { label: 'ATHX Benchmark Calculator', href: '/athx-benchmark-calculator' },
        { label: 'Kettlebell Complex Generator', href: '/kettlebell-complex-generator' },
        { label: 'Deck of Cards', href: '/deckofcards' },
        { label: 'Core Activation', href: '/core-activation' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: 'Blog', href: '/blog' },
        { label: 'About', href: '/about' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'Email feedback', href: 'mailto:feedback@ironvolume.com' },
        {
          label: 'Verdient',
          href: 'https://verdient.co.uk/',
          external: true,
        },
      ],
    },
  ]

  return (
    <footer
      className={`mt-12 border-t-2 border-ink bg-bone text-ink dark:border-bone dark:bg-ink dark:text-bone ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <div className="mb-3 flex items-center gap-2">
              <span aria-hidden="true" className="inline-block h-5 w-2 bg-ink dark:bg-lime" />
              <h3 className="font-display text-xl tracking-wide">IRON.VOLUME</h3>
            </div>
            <p className="text-sm text-fg-muted">
              Free workout generator for CrossFit, HYROX, and functional fitness.
            </p>
          </div>

          {footerSections.map((section) => (
            <nav key={section.title} aria-label={`${section.title} navigation`}>
              <h4 className="mb-4 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                / {section.title}
              </h4>
              <ul className="space-y-2">
                {section.links.map((link) =>
                  link.href.startsWith('mailto:') ? (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-fg no-underline transition-colors hover:text-lime"
                      >
                        {link.label}
                      </a>
                    </li>
                  ) : link.external ? (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-fg no-underline transition-colors hover:text-lime"
                      >
                        {link.label} <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ) : (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-fg no-underline transition-colors hover:text-lime"
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 border-t-2 border-ink pt-8 dark:border-bone">
          <div className="flex flex-col items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-widest text-fg-muted sm:flex-row">
            <p>© {currentYear} Iron Volume</p>
            <p>
              Built by{' '}
              <a
                href="https://verdient.co.uk/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-fg no-underline transition-colors hover:text-lime"
              >
                Verdient <span aria-hidden="true">↗</span>
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
