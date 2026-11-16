import { useEffect, useState } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { FaqSection } from '@/components/FaqSection'
import { Link } from '@/components/Link'
import { LINK_LIST } from '@/components/ui/tool-panel'
import KettlebellComplexGeneratorTool from '@/components/KettlebellComplexGenerator'
import { decodeComplexSetup } from '@/lib/kettlebellComplex/shareLink'
import { makeSeed } from '@/lib/seededRng'
import type { ComplexSetup } from '@/lib/kettlebellComplex/shareLink'
import {
  howToStructuredData,
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { KETTLEBELL_COMPLEX_FAQS } from './kettlebellComplexFaqs'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ToolPage } from '../components/ToolPage'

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
      text: 'Two to five movements is the working range. A descending ladder — five reps of the first movement, four of the next, and so on — keeps total time down as the movements get harder to hold together.',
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

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'Kettlebell Complex Generator', url: `${config.appUrl}/kettlebell-complex-generator` },
])

const faqData = faqStructuredData(KETTLEBELL_COMPLEX_FAQS)

const SSR_SEED = 'aaaaaa'

export function KettlebellComplexGenerator() {
  const [initialSetup, setInitialSetup] = useState<Partial<ComplexSetup>>({})
  const [initialSeed, setInitialSeed] = useState<string>(SSR_SEED)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const params = new URLSearchParams(window.location.search)
    const decoded = decodeComplexSetup(params)
    setInitialSetup(decoded)
    setInitialSeed(decoded.seed ?? makeSeed())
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToData) }}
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
        <Breadcrumbs
          items={[{ label: 'Kettlebell Complex Generator', href: '/kettlebell-complex-generator' }]}
        />
        <PageTitle
          eyebrow="Kettlebell · Generator"
          title="Kettlebell Complex Generator"
          description="Chains where the bell never touches down — every movement starts where the last one finished."
        />

        <div data-testid="tool">
          <KettlebellComplexGeneratorTool
            key={hydrated ? 'hydrated' : 'default'}
            initialSeed={initialSeed}
            initialSetup={initialSetup}
          />
        </div>

        <section aria-labelledby="complex-how-heading">
          <h2 id="complex-how-heading">How the kettlebell complex generator works</h2>
          <p>
            A complex is a walk through the bell&apos;s positions. The bell never touches down, so
            each movement has to begin where the last one finished — a clean ends in the rack, so
            whatever comes next starts from the rack. This generator treats those positions as a
            graph and walks it, which means it cannot produce the kind of sequence that needs an
            undocumented bell drop halfway through.
          </p>
          <p>
            It also counts drive patterns rather than movement names. Swing, clean, snatch and high
            pull are one hip drive projecting the bell to four different heights: a complex built
            from all four looks varied but hits the posterior chain four times, and the movement
            names hide that. No drive pattern runs more than twice in a row, so a strict press into
            a push press into a jerk is rejected just as three ballistics are. Ballistic work is
            also confined to the first half, for the same reason technique fails before strength
            does.
          </p>
          <p>
            Load for the weakest link. The whole complex runs at the weight of the hardest single
            movement in it, which is usually a press rather than a swing. A bell that is too heavy
            for that movement makes technique break down as fatigue builds, so pick the weight you
            can press cleanly for every rep, and stop the set when form slips.
          </p>
          <p>
            Rounds, rest and bell weight are left to you. See{' '}
            <Link href="/blog/kettlebell-complex-workouts-how-to-program">
              how to program kettlebell complex workouts
            </Link>{' '}
            for a framework by goal.
          </p>
        </section>

        <section aria-labelledby="complex-positions-heading">
          <h2 id="complex-positions-heading">The four positions</h2>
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
        </section>

        <FaqSection faqs={KETTLEBELL_COMPLEX_FAQS} headingId="complex-faq-heading" />

        <nav aria-labelledby="complex-related-heading" className={LINK_LIST}>
          <h2 id="complex-related-heading">Related tools</h2>
          <ul>
            <li>
              <Link href="/workout-generator">WOD Generator</Link>
            </li>
            <li>
              <Link href="/deckofcards">Deck of Cards Workout Generator</Link>
            </li>
          </ul>
        </nav>
      </ToolPage>
    </>
  )
}
