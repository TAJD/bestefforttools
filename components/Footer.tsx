import React from 'react'
import Link from 'next/link'
import { Github } from 'lucide-react'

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
        { label: 'Deck of Cards', href: '/deckofcards' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: 'Exercise Library', href: '/exercises' },
        { label: 'Workout Templates', href: '/workout-templates' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Feedback', href: '/feedback' },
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
      className={`mt-12 border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900 ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand Section */}
          <div className="col-span-2 md:col-span-1">
            <h3 className="mb-4 text-lg font-bold text-paynes dark:text-white">
              Best Effort Tools
            </h3>
            <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              Free workout generator for CrossFit, HYROX, and functional fitness training.
            </p>
            <div className="flex gap-4">
              <a
                href="https://github.com/TAJD/bestefforttools"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 transition-colors hover:text-paynes dark:text-gray-400 dark:hover:text-white"
                aria-label="GitHub"
              >
                <Github className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Footer Sections */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-900 dark:text-gray-200">
                {section.title}
              </h4>
              <ul className="space-y-2">
                {section.links.map((link) =>
                  link.external ? (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-gray-600 transition-colors hover:text-paynes dark:text-gray-400 dark:hover:text-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ) : (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-gray-600 transition-colors hover:text-paynes dark:text-gray-400 dark:hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 border-t border-gray-200 pt-8 dark:border-gray-800">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              © {currentYear} Best Effort Tools. All rights reserved.
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Made with 💪 by{' '}
              <a
                href="https://verdient.co.uk/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-paynes transition-colors hover:text-verdigris dark:text-gray-300 dark:hover:text-verdigris"
              >
                Verdient
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
