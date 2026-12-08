import { PageTitle } from '@/components/ui/page-title'
import { FaqSection } from '@/components/FaqSection'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import CoreActivation from '@/components/CoreActivation'
import {
  howToStructuredData,
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { CORE_FAQS } from './coreActivationFaqs'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ToolPage } from '../components/ToolPage'

const structuredData = softwareApplicationStructuredData({
  name: 'Core Activation Tool',
  description:
    'Daily core exercises targeting different movement patterns. 3 exercises from distinct modality categories for comprehensive core engagement.',
  url: `${config.appUrl}/core-activation`,
  category: 'Core Training',
})

const howToData = howToStructuredData({
  name: 'How to Activate Your Core Daily',
  description:
    'A 5-minute daily core routine using three exercises from distinct movement modalities — rotation, flexion, and extension — for balanced core engagement before training.',
  totalTime: 'PT5M',
  steps: [
    {
      name: 'Open the daily core set',
      text: 'Visit the Core Activation tool. It rotates three exercises each day, drawn from three distinct modality categories so the routine never doubles up on the same movement pattern.',
    },
    {
      name: 'Warm up briefly',
      text: 'Spend 30 seconds with light cat-cow or hip-circle mobility before the first exercise. Cold core engagement before warming the spine increases the risk of low-back tightness.',
    },
    {
      name: 'Perform the rotation or anti-rotation exercise',
      text: 'Complete the prescribed reps, focusing on resisting unwanted movement rather than maximising range. Quality of bracing beats speed.',
    },
    {
      name: 'Perform the flexion or anti-extension exercise',
      text: 'Engage through full range, keeping the lower back pressed flat. Stop short of failure — core activation is a primer, not a finisher.',
    },
    {
      name: 'Perform the extension or anti-flexion exercise',
      text: 'Move slowly through extension; pause briefly at the top of each rep to feel the posterior chain engage.',
    },
    {
      name: 'Repeat tomorrow',
      text: 'Reload the page the next day for a fresh set. Consistent daily exposure across modalities is more effective than long sessions twice a week.',
    },
  ],
})

const faqData = faqStructuredData(CORE_FAQS)

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'Core Activation', url: `${config.appUrl}/core-activation` },
])

export function CoreActivationPage() {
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <ToolPage>
        <Breadcrumbs items={[{ label: 'Core Activation', href: '/core-activation' }]} />
        <PageTitle
          eyebrow="Warm-up · Daily"
          title="Daily Core Activation Generator"
          description="Three short core exercises from different movement patterns. A fresh set every day — five minutes before you train."
        />

        <div data-testid="tool">
          <CoreActivation />
        </div>

        <section>
          <p>
            Iron Volume&apos;s daily core activation generator gives you three targeted exercises
            each session, drawn from distinct movement modalities — rotation, flexion, extension,
            lateral flexion, and thoracic mobility — so you never double up on the same pattern two
            days running. The tool rotates the selection daily, keeping the stimulus fresh and
            preventing the habituation that makes long-standing core routines stop producing
            results.
          </p>
          <p>
            Core activation is different from core training. The goal here is priming the nervous
            system and establishing the bracing patterns you&apos;ll rely on during a main session,
            not accumulating fatigue. That is why each set is brief and rep counts are moderate —
            enough to wake up the stabilisers without loading the spine before it&apos;s ready.
            Spend five minutes on the daily set before your warm-up and the lifts that follow will
            feel more controlled.
          </p>
          <p>
            Athletes preparing for HYROX will find the core activation set especially useful: every
            HYROX station demands trunk stiffness under load, and a daily rotation-and-anti-rotation
            routine builds the midline endurance that protects you in the final run segments when
            fatigue starts to compromise form. Choose between exercises or yoga poses depending on
            how your body feels that morning.
          </p>
        </section>

        <section>
          <h2>About Core Modalities</h2>
          <p>
            <strong>Rotation &amp; Anti-Rotation:</strong> Control and resist twisting forces
          </p>
          <p>
            <strong>Flexion &amp; Anti-Extension:</strong> Forward bending and resisting extension
          </p>
          <p>
            <strong>Extension &amp; Anti-Flexion:</strong> Backward bending and resisting flexion
          </p>
          <p>
            <strong>Lateral Flexion &amp; Anti-Lateral Flexion:</strong> Side bending and stability
          </p>
          <p>
            <strong>Thoracic Mobility:</strong> Upper spine movement and rotation
          </p>
          <p>
            <strong>Bridge Work:</strong> Hip extension and posterior chain activation
          </p>
        </section>

        <FeedbackWidget generatorId="core-activation" label="Rate this routine" />

        <FaqSection faqs={CORE_FAQS} headingId="core-faq-heading" />
      </ToolPage>
    </>
  )
}
