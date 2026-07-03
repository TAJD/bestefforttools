import React from 'react'
import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { decodeDeckSetup } from '@/lib/deckShareLink'
import { getSEOTags } from '@/lib/seo'
import DeckOfCardsWorkoutGenerator from '@/components/DeckOfCardsWorkoutGenerator'
import { softwareApplicationStructuredData, faqStructuredData } from '@/lib/structuredData'
import { QuickStartGuide } from '@/components/QuickStartGuide'
import { Shuffle, RotateCw, Flag } from 'lucide-react'

export const metadata = getSEOTags({
  title: 'Deck of Cards Workout Generator | Free Random WOD Builder | Iron Volume',
  description:
    "Build unpredictable workouts with Iron Volume's free deck of cards workout generator. Assign exercises to suits, draw cards, and let chance determine your reps — no equipment needed.",
  openGraph: {
    url: config.appUrl + '/deckofcards',
  },
  canonicalUrlRelative: '/deckofcards',
  keywords: [
    'deck of cards workout generator',
    'deck of cards workout',
    'playing card workout generator',
    'card workout generator',
    'free random wod builder',
    'Iron Volume deck of cards',
    'card based workout',
    'deck workout generator',
  ],
})

const structuredData = softwareApplicationStructuredData({
  name: 'Deck of Cards Workout Generator',
  description:
    'Build unpredictable workouts with a virtual deck of cards. Assign exercises to suits and let chance determine your reps — free on Iron Volume.',
  url: `${config.appUrl}/deckofcards`,
  category: 'Fitness Games',
})

const deckFaqs = [
  {
    question: 'What is a deck of cards workout?',
    answer:
      "A deck of cards workout assigns one exercise to each suit — for example, hearts = push-ups, spades = squats, diamonds = burpees, clubs = sit-ups. Draw cards one at a time and perform the assigned exercise for the number of reps matching the card's face value. Face cards count as 10 reps; aces count as 11. The workout finishes when the deck runs out.",
  },
  {
    question: 'How many reps are face cards worth?',
    answer:
      'Jacks, queens, and kings each count as 10 reps. Aces count as 11 reps. A full 52-card deck accumulates significant volume across all four suits, so adjust your suit assignments to lighter or heavier movements based on how long you want the session to run.',
  },
  {
    question: 'Can I do a deck of cards workout without equipment?',
    answer:
      "Yes. Set all four suits to bodyweight exercises — push-ups, squats, lunges, and burpees are a classic combination — and the workout requires nothing but floor space. Iron Volume's generator lets you customise suit assignments before you start, so building an equipment-free version is just a matter of picking the right movements.",
  },
  {
    question: "How does Iron Volume's deck of cards generator work?",
    answer:
      'Enter an exercise for each of the four suits, then tap Generate. The tool shuffles a virtual 52-card deck and displays the full draw sequence. Work through the cards in order — each card tells you the movement and rep count. You can share your setup as a link so a training partner or class gets the same deck in the same order.',
  },
  {
    question: 'Is the deck of cards workout good for groups?',
    answer:
      "Yes — it is one of the best formats for group training because everyone works from the same shared card sequence, which creates natural pacing accountability without any programming overhead. One person reads the cards aloud, the whole group works, and no one finishes on a different card. Iron Volume's generator makes it easy to lock in a card order and share it before the session.",
  },
]

const faqData = faqStructuredData(deckFaqs)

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Deck of Cards Workout Generator" />

        <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
          <p className="text-sm leading-relaxed text-fg">
            Iron Volume&apos;s deck of cards workout generator turns a standard 52-card deck into
            your training programme. Assign an exercise to each suit — squat, push-up, burpee,
            whatever matches your session goal — and the face value of each drawn card determines
            the rep count. Face cards count as 10 reps; aces as 11. Because the draw order is
            shuffled every time, no two sessions are identical, and you cannot cherry-pick the easy
            cards or skip the hard ones. That unpredictability is the point: it forces pacing
            discipline, because a run of high-value cards will catch you out if you sprint the early
            draws.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            The format scales naturally to any context. Solo athletes use it as a finisher or
            standalone metcon. Group classes draw from a shared sequence so everyone faces the same
            card order at the same time — no programming overhead, instant accountability.
            Travelling without gym access? Set all four suits to bodyweight movements and the deck
            travels with you. Iron Volume saves your suit assignments and lets you share them as a
            link, so you can bookmark a favourite setup or send the exact deck to a training partner
            before the session starts.
          </p>
        </div>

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

        <DeckOfCardsWorkoutGenerator initialExercises={decoded.exercises} />

        <section aria-labelledby="deck-faq-heading" className="space-y-3">
          <h2 id="deck-faq-heading" className="text-xl font-semibold text-fg dark:text-bone">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2">
            {deckFaqs.map((faq, i) => (
              <details key={i} className="rounded-none border border-ink dark:border-bone">
                <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
                  {faq.question}
                </summary>
                <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
