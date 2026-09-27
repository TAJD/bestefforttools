import { useEffect, useState } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { FaqSection } from '@/components/FaqSection'
import DeckOfCardsWorkoutGenerator from '@/components/DeckOfCardsWorkoutGenerator'
import { decodeDeckSetup } from '@/lib/deckShareLink'
import {
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { DECK_FAQS } from './deckOfCardsFaqs'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ToolPage } from '../components/ToolPage'

const structuredData = softwareApplicationStructuredData({
  name: 'Deck of Cards Workout Generator',
  description:
    'Build unpredictable workouts with a virtual deck of cards. Assign exercises to suits and let chance determine your reps — free on Iron Volume.',
  url: `${config.appUrl}/deckofcards`,
  category: 'Fitness Games',
})
const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'Deck of Cards Workout Generator', url: `${config.appUrl}/deckofcards` },
])
const faqData = faqStructuredData(DECK_FAQS)

export function DeckOfCards() {
  const [initialExercises, setInitialExercises] = useState<
    [string, string, string, string] | undefined
  >(undefined)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const params = new URLSearchParams(window.location.search)
    const decoded = decodeDeckSetup(params)
    setInitialExercises(decoded.exercises)
    setHydrated(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      <ToolPage>
        <Breadcrumbs items={[{ label: 'Deck of Cards Workout Generator', href: '/deckofcards' }]} />
        <PageTitle title="Deck of Cards Workout Generator" />

        <section>
          <h2>How This Works</h2>
          <p>Keep the defaults or hit Surprise me for a random combination.</p>
          <p>Draw a card, do the assigned exercise for its rep count, repeat.</p>
          <p>The workout ends when the last card is drawn.</p>
        </section>

        <div data-testid="tool">
          <DeckOfCardsWorkoutGenerator
            key={hydrated ? 'hydrated' : 'default'}
            initialExercises={initialExercises}
          />
        </div>

        <section>
          <p>
            Iron Volume&apos;s deck of cards workout generator turns a standard 52-card deck into
            your training programme. Assign an exercise to each suit — squat, push-up, burpee,
            whatever matches your session goal — and the face value of each drawn card determines
            the rep count. Face cards count as 10 reps; aces as 11. Because the draw order is
            shuffled every time, no two sessions are identical, and you cannot cherry-pick the easy
            cards or skip the hard ones. That unpredictability is the point: it forces pacing
            discipline, because a run of high-value cards will catch you out if you sprint the early
            draws.
          </p>
          <p>
            The format scales naturally to any context. Solo athletes use it as a finisher or
            standalone metcon. Group classes draw from a shared sequence so everyone faces the same
            card order at the same time — no programming overhead, instant accountability.
            Travelling without gym access? Set all four suits to bodyweight movements and the deck
            travels with you. Iron Volume saves your suit assignments and lets you share them as a
            link, so you can bookmark a favourite setup or send the exact deck to a training partner
            before the session starts.
          </p>
        </section>

        <FaqSection faqs={DECK_FAQS} headingId="deck-faq-heading" />
      </ToolPage>
    </>
  )
}
