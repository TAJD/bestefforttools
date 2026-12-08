'use client'

import { Suspense, lazy, useEffect, useState } from 'react'

import { ChunkBoundary } from '@/components/ChunkBoundary'
import { PROMPT_MIN_HEIGHT } from '@/components/feedbackStyles'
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
    if (when && isFeedbackEnabled() && canPrompt('missing', undefined)) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setEligible(true)
    }
  }, [when])

  if (!eligible) return null

  return (
    <div className="border-2 border-ink bg-surface-2 p-5 dark:border-bone dark:bg-ink-2">
      <ChunkBoundary fallback={null}>
        <Suspense fallback={<div className={PROMPT_MIN_HEIGHT} />}>
          <MissingPrompt pageId={pageId} />
        </Suspense>
      </ChunkBoundary>
    </div>
  )
}
