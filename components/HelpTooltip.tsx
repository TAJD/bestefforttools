'use client'

import React, { useState } from 'react'
import { HelpCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface HelpTooltipProps {
  content: string
  children?: React.ReactNode
}

export const HelpTooltip: React.FC<HelpTooltipProps> = ({ content, children }) => {
  const [isVisible, setIsVisible] = useState(false)
  const [isClicked, setIsClicked] = useState(false)

  const handleMouseEnter = () => {
    if (!isClicked) {
      setIsVisible(true)
    }
  }

  const handleMouseLeave = () => {
    if (!isClicked) {
      setIsVisible(false)
    }
  }

  const handleClick = () => {
    const newClickedState = !isClicked
    setIsClicked(newClickedState)
    setIsVisible(newClickedState)
  }

  return (
    <div className="relative inline-block">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-1 text-fg-muted hover:text-fg-muted dark:text-fg-muted dark:hover:text-fg-muted"
        aria-label="More information"
        aria-expanded={isVisible}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        <HelpCircle className="h-4 w-4" aria-hidden="true" />
      </Button>
      {isVisible && (
        <div className="absolute z-10 mt-1 w-64 rounded-none border border-ink bg-bone p-3 text-sm shadow-brutal dark:border-bone dark:bg-ink-2 dark:text-fg">
          <div className="text-fg">{content}</div>
          {children}
        </div>
      )}
    </div>
  )
}
