import React from 'react'
import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { decodeComplexSetup } from '@/lib/kettlebellComplex/shareLink'
import { makeSeed } from '@/lib/seededRng'
import { seoConfigs } from '@/lib/seoConfigs'
import KettlebellComplexGenerator from '@/components/KettlebellComplexGenerator'
import {
  howToStructuredData,
  softwareApplicationStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'

export const metadata = seoConfigs.kettlebellComplex

const structuredData = softwareApplicationStructuredData({
  name: 'Kettlebell Complex Generator',
  description:
    'Generate kettlebell complexes where the bell never touches down. Every movement starts where the last one finished, so the sequence is always physically possible.',
  url: `${config.appUrl}/kettlebell-complex-generator`,
  category: 'Kettlebell Training',
})

const howToData = howToStructuredData({
  name: 'How to Run a Kettlebell Complex',
  description:
    'A kettlebell complex is a chain of movements performed without setting the bell down. Generate one, load it for the hardest movement in the chain, and work through the sequence in order.',
  totalTime: 'PT12M',
  steps: [
    {
      name: 'Choose one bell or two',
      text: 'Single-bell complexes are performed on one side and then repeated on the other. Double-bell complexes drop the movements that need a free hand, such as the windmill.',
    },
    {
      name: 'Pick the length and rep scheme',
      text: 'Three to five movements is the working range. A descending ladder — five reps of the first movement, four of the next, and so on — keeps total time down as the movements get harder to hold together.',
    },
    {
      name: 'Load for the weakest link',
      text: 'The whole complex runs at the weight of the hardest single movement in it. If there is a strict press in the chain, the bell is press weight, not swing weight.',
    },
    {
      name: 'Work through the sequence without setting the bell down',
      text: 'Each movement begins in the position the last one finished in. On the final rep of a movement you stay in the end position rather than returning, which is what chains the complex together.',
    },
    {
      name: 'Lower the bell and rest',
      text: 'Put the bell down only once the last movement is finished. Rest fully before the next round — complexes are a strength-endurance stimulus, not a conditioning finisher.',
    },
  ],
})

const complexFaqs = [
  {
    question: 'What is a kettlebell complex?',
    answer:
      'A kettlebell complex is a sequence of movements performed back to back without putting the bell down. Because the bell stays in your hands throughout, each movement has to begin in the position the previous one finished in — a clean ends in the rack, so whatever follows must start from the rack. That constraint is what separates a complex from a circuit, where you are free to reset between exercises.',
  },
  {
    question: 'How does this generator avoid producing impossible sequences?',
    answer:
      "The generator treats the bell's positions — ground, hang, rack and overhead — as a graph, and each movement as an edge between two positions. It then walks that graph, so every movement it picks is one that can actually start where the last one ended. A random selection would happily produce '5 snatches, 5 front squats', which needs an undocumented bell drop between them. Walking the graph makes that output structurally impossible rather than filtering it out afterwards.",
  },
  {
    question: 'Why are swings, cleans and snatches limited to the first half?',
    answer:
      'Those movements share a single explosive hip drive, and ballistic technique degrades faster under fatigue than grinding strength does — and degrades more dangerously. A sloppy snatch at the end of a long set is a shoulder or a lower back. Confining the ballistic work to the first half of the complex means the fast movements happen while your technique is still intact.',
  },
  {
    question: 'What does the relative load number mean?',
    answer:
      'It is a weighted sum of the reps, where each movement carries a cost per rep reflecting how demanding it is. Use it to compare one generated complex against another — a complex scoring 30 asks more of you than one scoring 18. It is deliberately not a difficulty rating or a calorie figure, because a weighted rep sum cannot support either claim.',
  },
  {
    question: 'How heavy should the bell be for a complex?',
    answer:
      'Load for the weakest link. The whole complex runs at the weight of the hardest single movement in the chain, which is usually a strict press or an overhead squat rather than a swing. This is what makes complexes relatively safe to programme without supervision: if you pick a bell that is too heavy, you physically cannot complete the chain, so the mistake stops the set rather than causing an injury.',
  },
  {
    question: 'What is the grip index?',
    answer:
      'A weighted measure of how much the sequence asks of your hands, based on the grip cost of each movement and the reps prescribed. Grip failure ending a set before the intended training stimulus is the most common way complexes go wrong, so the generator also refuses to stack more than two high-grip movements in a row.',
  },
]

const faqData = faqStructuredData(complexFaqs)

export default async function KettlebellComplexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(sp)) {
    if (typeof value === 'string') params.set(key, value)
  }
  const initialSetup = decodeComplexSetup(params)
  const initialSeed = initialSetup.seed ?? makeSeed()

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        <PageTitle title="Kettlebell Complex Generator" eyebrow="Kettlebell" />

        <div className="border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
          <p className="text-sm leading-relaxed text-fg">
            A complex is a walk through the bell&apos;s positions. The bell never touches down, so
            each movement has to begin where the last one finished — a clean ends in the rack, so
            whatever comes next starts from the rack. This generator treats those positions as a
            graph and walks it, which means it cannot produce the kind of sequence that needs an
            undocumented bell drop halfway through.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            It also counts drive patterns rather than movement names. Swing, clean, snatch and high
            pull are one hip drive projecting the bell to four different heights: a complex built
            from all four looks varied but hits the posterior chain four times, and the movement
            names hide that. Ballistic work is confined to the first half for the same reason
            technique fails before strength does.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            Load for the weakest link. The whole complex runs at the weight of the hardest single
            movement in it, which is usually a press rather than a swing — and that is what makes
            complexes comparatively safe to programme blind. Pick a bell that is too heavy and the
            chain simply stops, rather than breaking down under you.
          </p>
        </div>

        <KettlebellComplexGenerator
          key={params.toString()}
          initialSeed={initialSeed}
          initialSetup={initialSetup}
        />

        <section
          aria-labelledby="complex-positions-heading"
          className="bg-surface-2 p-6 dark:bg-ink-2"
        >
          <h2
            id="complex-positions-heading"
            className="mb-3 text-lg font-semibold text-fg dark:text-bone"
          >
            The four positions
          </h2>
          <div className="space-y-2 text-sm text-fg">
            <p>
              <strong>Ground:</strong> bell on the floor. Appears only at the start and the end.
            </p>
            <p>
              <strong>Hang:</strong> arm straight, bell down. Swings, rows, stiff-leg deadlifts and
              suitcase work live here.
            </p>
            <p>
              <strong>Rack:</strong> bell on the shoulder. Front squats, rack lunges, good mornings
              and every press start here.
            </p>
            <p>
              <strong>Overhead:</strong> locked out. Overhead squats, overhead lunges, windmills and
              waiter walks.
            </p>
          </div>
        </section>

        <section aria-labelledby="complex-faq-heading" className="space-y-3">
          <h2 id="complex-faq-heading" className="text-xl font-semibold text-fg dark:text-bone">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2">
            {complexFaqs.map((faq) => (
              <details key={faq.question} className="border border-ink dark:border-bone">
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
