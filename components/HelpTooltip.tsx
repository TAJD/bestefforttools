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
        className="h-6 w-6 p-1 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        <HelpCircle className="h-4 w-4" />
      </Button>
      {isVisible && (
        <div className="absolute z-10 mt-1 w-64 rounded-lg border border-gray-200 bg-white p-3 text-sm shadow-lg dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
          <div className="text-gray-700 dark:text-gray-300">{content}</div>
          {children}
        </div>
      )}
    </div>
  )
}
