import React from 'react'

interface FooterProps {
  /** The URL to link to for the company/creator link */
  companyUrl?: string
  /** The text to display for the company/creator link */
  companyName?: string
  /** Whether to show the copyright notice */
  showCopyright?: boolean
  /** Custom copyright text (if not provided, uses current year + "All rights reserved") */
  copyrightText?: string
  /** Additional CSS classes to apply to the footer */
  className?: string
}

/**
 * A reusable footer component with company branding and copyright notice.
 * Designed to stick to the bottom of the page when used with flexbox layout.
 */
export const Footer: React.FC<FooterProps> = ({
  companyUrl = 'https://verdient.co.uk/',
  companyName = 'A Verdient creation',
  showCopyright = true,
  copyrightText,
  className = '',
}) => {
  const currentYear = new Date().getFullYear()
  const defaultCopyright = `© ${currentYear} All rights reserved`

  return (
    <footer className={`mt-12 bg-gray-900 py-6 text-white ${className}`}>
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-sm">
          <a
            href={companyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-400 transition-colors duration-200 hover:text-blue-300"
          >
            {companyName}
          </a>
        </p>
        {showCopyright && (
          <p className="mt-2 text-xs text-gray-400">{copyrightText || defaultCopyright}</p>
        )}
      </div>
    </footer>
  )
}

export default Footer
