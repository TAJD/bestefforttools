'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface HelpTooltipProps {
  content: string
  children?: React.ReactNode
}

const BUBBLE_WIDTH = 256
const EDGE = 12

export const HelpTooltip: React.FC<HelpTooltipProps> = ({ content, children }) => {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const bubbleId = useId()

  const place = () => {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return
    const width = Math.min(BUBBLE_WIDTH, window.innerWidth - EDGE * 2)
    const left = Math.min(Math.max(rect.left, EDGE), window.innerWidth - width - EDGE)
    setPosition({ top: rect.bottom + 4, left })
  }

  const show = () => {
    place()
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (!buttonRef.current?.contains(target) && !bubbleRef.current?.contains(target)) {
        setOpen(false)
      }
    }
    const onScroll = () => place()
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [open])

  return (
    <span className="relative inline-flex shrink-0">
      <button
        ref={buttonRef}
        type="button"
        className="-my-2 inline-flex h-11 w-11 items-center justify-center text-fg-muted hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink dark:focus-visible:outline-lime"
        aria-label="More information"
        aria-describedby={open ? bubbleId : undefined}
        onClick={show}
        onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
        onFocus={show}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false)
        }}
      >
        <HelpCircle className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && position && (
        <div
          ref={bubbleRef}
          id={bubbleId}
          role="tooltip"
          style={{
            top: position.top,
            left: position.left,
            width: `min(${BUBBLE_WIDTH}px, calc(100vw - ${EDGE * 2}px))`,
          }}
          className={cn(
            'fixed z-50 border-2 border-ink bg-bone p-3 text-sm font-normal normal-case tracking-normal text-fg shadow-brutal',
            'dark:border-bone dark:bg-ink-2'
          )}
        >
          {content}
          {children}
        </div>
      )}
    </span>
  )
}
