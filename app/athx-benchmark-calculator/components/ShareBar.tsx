'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'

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
      <Button type="button" variant="secondary" size="lg" onClick={handleCopy}>
        {copied ? '✓ Copied' : 'Copy share link'}
      </Button>
      <p className="text-xs text-fg-muted">Link encodes your inputs for sharing.</p>
    </div>
  )
}
