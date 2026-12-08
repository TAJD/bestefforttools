'use client'

import { Suspense, lazy, useEffect, useState } from 'react'

import { ChunkBoundary } from '@/components/ChunkBoundary'
import { PROMPT_CARD_CLASSES, PROMPT_INNER_HEIGHT } from '@/components/feedbackStyles'
import { isFeedbackEnabled } from '@/lib/feedbackClient'
import { canPrompt } from '@/lib/feedbackPrompts'

const MissingPrompt = lazy(() => import('@/components/MissingPrompt'))

interface MissingPromptSlotProps {
  pageId: 'updates' | 'history'
  when?: boolean
}

export default function MissingPromptSlot({ pageId, when = true }: MissingPromptSlotProps) {
  const [eligible, setEligible] = useState(false)

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setEligible(when && isFeedbackEnabled() && canPrompt('missing', undefined))
  }, [when])

  if (!eligible || !when) return null

  return (
    <ChunkBoundary fallback={null}>
      <Suspense
        fallback={
          <div className={PROMPT_CARD_CLASSES}>
            <div className={PROMPT_INNER_HEIGHT} />
          </div>
        }
      >
        <MissingPrompt pageId={pageId} />
      </Suspense>
    </ChunkBoundary>
  )
}
