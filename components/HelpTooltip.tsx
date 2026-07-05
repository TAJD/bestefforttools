'use client'

import React, { useId, useState } from 'react'
import { HelpCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface HelpTooltipProps {
  content: string
  children?: React.ReactNode
}

export const HelpTooltip: React.FC<HelpTooltipProps> = ({ content, children }) => {
  const [isVisible, setIsVisible] = useState(false)
  const tooltipId = useId()

  const show = () => setIsVisible(true)
  const hide = () => setIsVisible(false)

  return (
    <div className="relative inline-block shrink-0">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-1 text-fg-muted hover:text-fg-muted dark:text-fg-muted dark:hover:text-fg-muted"
        aria-label="More information"
        aria-describedby={isVisible ? tooltipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onKeyDown={(e) => {
          if (e.key === 'Escape') hide()
        }}
      >
        <HelpCircle className="h-4 w-4" aria-hidden="true" />
      </Button>
      {isVisible && (
        <div
          id={tooltipId}
          role="tooltip"
          className={cn(
            'absolute z-10 mt-1 w-64 rounded-none border border-ink',
            'bg-bone p-3 text-sm shadow-brutal dark:border-bone dark:bg-ink-2 dark:text-fg'
          )}
        >
          <div className="text-fg">{content}</div>
          {children}
        </div>
      )}
    </div>
  )
}
