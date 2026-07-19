'use client'

import React from 'react'
import { Clipboard, Image as ImageIcon, Share2 } from 'lucide-react'

import type { UseWorkoutShareResult } from '@/lib/useWorkoutShare'

import { Button, type ButtonProps } from '@/components/ui/button'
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

const BUTTON_VARIANTS: Record<NonNullable<Props['variant']>, ButtonProps['variant']> = {
  inline: 'outline',
  solid: 'secondary',
}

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
  const buttonVariant = BUTTON_VARIANTS[variant]

  return (
    <>
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={buttonVariant}
            size="lg"
            onClick={copyLink}
            disabled={disabled}
            aria-label="Copy share link"
            title="Copy a link that reproduces this exact workout"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            Share
          </Button>
          <Button
            type="button"
            variant={buttonVariant}
            size="lg"
            onClick={shareAsText}
            disabled={disabled}
            aria-label="Copy workout as plain text"
          >
            <Clipboard className="h-4 w-4" aria-hidden="true" />
            Copy text
          </Button>
          <Button
            type="button"
            variant={buttonVariant}
            size="lg"
            onClick={shareAsImage}
            disabled={disabled}
            aria-label="Save workout as image"
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            Image
          </Button>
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
