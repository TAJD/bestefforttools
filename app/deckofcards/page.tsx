import React from 'react'
import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { decodeDeckSetup } from '@/lib/deckShareLink'
import { getSEOTags } from '@/lib/seo'
import DeckOfCardsWorkoutGenerator from '@/components/DeckOfCardsWorkoutGenerator'
import { softwareApplicationStructuredData } from '@/lib/structuredData'

export const metadata = getSEOTags({
  title: 'Deck of Cards Workout Generator - Random Card Workouts',
  description:
    'Create unpredictable workouts with a virtual deck of cards. Assign exercises to suits and let chance determine your reps.',
  openGraph: {
    url: config.appUrl + '/deckofcards',
  },
  canonicalUrlRelative: '/deckofcards',
  keywords: [
    'deck of cards workout',
    'card workout',
    'playing card workout',
    'deck workout',
    'card exercise',
    'deck of cards exercise',
    'card fitness',
    'deck of cards fitness',
    'playing card exercise',
    'card workout generator',
    'deck workout generator',
    'deck of cards workout generator',
    'playing card workout generator',
    'card based workout',
    'fitness cards',
    'exercise cards',
    'workout cards',
    'card game workout',
    'deck of cards exercise generator',
    'playing card fitness',
    'free card workout',
    'free deck workout',
    'deck of cards training',
    'card based exercise',
    'playing card exercise routine',
  ],
})

const structuredData = softwareApplicationStructuredData({
  name: 'Deck of Cards Workout Generator',
  description:
    'Create unpredictable workouts with a virtual deck of cards. Assign exercises to suits and let chance determine your reps.',
  url: `${config.appUrl}/deckofcards`,
  category: 'Fitness Games',
})

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === 'string') params.set(k, v)
  }
  const decoded = decodeDeckSetup(params)
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Deck of Cards Workout Generator" />
        <DeckOfCardsWorkoutGenerator initialExercises={decoded.exercises} />
      </div>
    </>
  )
}
