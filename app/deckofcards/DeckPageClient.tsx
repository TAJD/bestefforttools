'use client'

import React from 'react'
import { useSearchParams } from 'next/navigation'
import DeckOfCardsWorkoutGenerator from '@/components/DeckOfCardsWorkoutGenerator'
import { decodeDeckSetup } from '@/lib/deckShareLink'

export function DeckPageClient() {
  const searchParams = useSearchParams()
  const params = React.useMemo(
    () => new URLSearchParams(searchParams?.toString() ?? ''),
    [searchParams]
  )
  const decoded = React.useMemo(() => decodeDeckSetup(params), [params])
  return <DeckOfCardsWorkoutGenerator initialExercises={decoded.exercises} />
}
