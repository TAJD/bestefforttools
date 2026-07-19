'use client'

import React from 'react'
import { Clipboard, Image as ImageIcon, Share2 } from 'lucide-react'

import type { UseWorkoutShareResult } from '@/lib/useWorkoutShare'

import { WorkoutShareCard } from '@/components/WorkoutShareCard'

interface Props {
  controller: UseWorkoutShareResult
  /** True when there's nothing to share yet (e.g. before first generation). */
  disabled?: boolean
  /**
   * Visual variant. `inline` matches the legacy WorkoutDisplay button bar
   * (ink outline). `solid` matches the Hyrox modals (ink outline).
   */
  variant?: 'inline' | 'solid'
}

const INLINE_STYLE = [
  'border-ink text-ink hover:bg-ink hover:text-bone focus:ring-ink',
  'dark:border-bone dark:text-bone dark:hover:bg-bone dark:hover:text-ink dark:focus:ring-bone',
  'inline-flex min-h-[44px] items-center gap-1 rounded-none border px-3 py-2 text-sm',
  'focus:outline-none focus:ring-2 focus:ring-offset-2',
].join(' ')

const SOLID_STYLE = [
  'inline-flex min-h-[44px] items-center gap-2 rounded-none border-2 border-ink bg-bone',
  'px-3 py-2 text-sm font-medium text-fg hover:bg-ink hover:text-bone',
  'dark:border-bone dark:bg-ink-2 dark:text-bone dark:hover:bg-bone dark:hover:text-ink',
  'focus:outline-none focus:ring-2 focus:ring-offset-2',
].join(' ')

const STYLES = {
  inline: INLINE_STYLE,
  solid: SOLID_STYLE,
} as const

/**
 * The single share UI used by every generator. Renders Link / Text / Image
 * buttons + a status line, plus the off-screen branded card during capture.
 *
 * Usage:
 *   const share = useWorkoutShare(buildSpec)
 *   <WorkoutShareMenu controller={share} disabled={!workout} />
 */
export const WorkoutShareMenu: React.FC<Props> = ({
  controller,
  disabled = false,
  variant = 'inline',
}) => {
  const { shareAsText, shareAsImage, copyLink, status, isCapturing, cardPayload, shareCardRef } =
    controller
  const className = STYLES[variant]

  return (
    <>
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyLink}
            disabled={disabled}
            aria-label="Copy share link"
            title="Copy a link that reproduces this exact workout"
            className={className}
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            Share
          </button>
          <button
            type="button"
            onClick={shareAsText}
            disabled={disabled}
            aria-label="Copy workout as plain text"
            className={className}
          >
            <Clipboard className="h-4 w-4" aria-hidden="true" />
            Copy text
          </button>
          <button
            type="button"
            onClick={shareAsImage}
            disabled={disabled}
            aria-label="Save workout as image"
            className={className}
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            Image
          </button>
        </div>
        {status && (
          <div className="break-all text-sm text-ink dark:text-lime" role="status">
            {status}
          </div>
        )}
      </div>

      {/* Off-screen branded share card — only mounted during capture. */}
      {isCapturing && cardPayload && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: -10000,
            left: -10000,
            pointerEvents: 'none',
          }}
        >
          <WorkoutShareCard ref={shareCardRef} payload={cardPayload} />
        </div>
      )}
    </>
  )
}
