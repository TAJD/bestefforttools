'use client'

import { Suspense, lazy, useEffect, useState } from 'react'

import { ChunkBoundary } from '@/components/ChunkBoundary'
import { PROMPT_CARD_CLASSES, PROMPT_MIN_HEIGHT } from '@/components/feedbackStyles'
import { isFeedbackEnabled } from '@/lib/feedbackClient'
import { canPrompt } from '@/lib/feedbackPrompts'
import { cn } from '@/lib/utils'

const MissingPrompt = lazy(() => import('@/components/MissingPrompt'))

interface MissingPromptSlotProps {
  pageId: 'updates' | 'history'
  when?: boolean
}

export default function MissingPromptSlot({ pageId, when = true }: MissingPromptSlotProps) {
  const [eligible, setEligible] = useState(false)

  useEffect(() => {
    if (when && isFeedbackEnabled() && canPrompt('missing', undefined)) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setEligible(true)
    }
  }, [when])

  if (!eligible || !when) return null

  return (
    <ChunkBoundary fallback={null}>
      <Suspense fallback={<div className={cn(PROMPT_CARD_CLASSES, PROMPT_MIN_HEIGHT)} />}>
        <MissingPrompt pageId={pageId} />
      </Suspense>
    </ChunkBoundary>
  )
}
