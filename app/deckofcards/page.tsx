import React from 'react'
import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'
import DeckOfCardsWorkoutGenerator from '@/components/DeckOfCardsWorkoutGenerator'

export const metadata = getSEOTags({
  title: 'Deck of Cards Workout Generator',
  description: 'Generate workouts using a deck of cards.',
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

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Deck of Cards Workout Generator" />
        <DeckOfCardsWorkoutGenerator />
      </div>
    </>
  )
}
