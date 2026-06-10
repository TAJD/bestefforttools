'use client'

import { useState } from 'react'

interface Props {
  buildLink: () => string
}

export function ShareBar({ buildLink }: Props) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildLink())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback: select + copy
      const url = buildLink()
      const el = document.createElement('textarea')
      el.value = url
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-none border-2 border-ink bg-bone px-4 py-2 text-sm font-medium text-fg hover:bg-ink/5 dark:border-bone dark:bg-ink-2 dark:text-bone dark:hover:bg-bone/5"
      >
        {copied ? '✓ Copied' : 'Copy share link'}
      </button>
      <p className="text-xs text-fg-muted">Link encodes your inputs for sharing.</p>
    </div>
  )
}
