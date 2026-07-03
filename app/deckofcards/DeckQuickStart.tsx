'use client'

import React from 'react'
import { QuickStartGuide } from '@/components/QuickStartGuide'
import { Shuffle, RotateCw, Flag } from 'lucide-react'

export default function DeckQuickStart() {
  return (
    <QuickStartGuide
      eyebrow="/ How This Works"
      title="How This Works"
      subtitle="Three steps from setup to a finished deck."
      headingLevel="h2"
      storageKey="deckofcards-quick-start-dismissed"
      showCta={false}
      steps={[
        {
          icon: Shuffle,
          title: 'Set your suits',
          description: 'Keep the defaults or hit Surprise me for a random combination.',
        },
        {
          icon: RotateCw,
          title: 'Flip and work',
          description: 'Draw a card, do the assigned exercise for its rep count, repeat.',
        },
        {
          icon: Flag,
          title: 'Finish the deck',
          description: 'The workout ends when the last card is drawn.',
        },
      ]}
    />
  )
}
