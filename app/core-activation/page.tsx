import React from 'react'
import CoreActivation from '@/components/CoreActivation'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'
import {
  howToStructuredData,
  softwareApplicationStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'

export const metadata = seoConfigs.coreActivation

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

const coreFaqs = [
  {
    question: 'What is a core activation exercise?',
    answer:
      "Core activation exercises prime the stabilising muscles of the trunk — not for maximum strength output, but to establish the bracing patterns you'll rely on during a main training session. The goal is to switch on the core before loading it, reducing the risk of compensatory movement and improving force transfer through the trunk.",
  },
  {
    question: 'How long should a core activation routine take?',
    answer:
      "A good core activation session takes 5–8 minutes — enough time to work through three movements with controlled reps but not so long that you accumulate fatigue before training. Iron Volume's daily set is designed for exactly this window: three exercises from distinct modalities that can be completed back to back as a pre-session warm-up.",
  },
  {
    question: 'Why does the tool show different exercises every day?',
    answer:
      'The tool rotates exercises daily by drawing from several movement modality categories — rotation, anti-rotation, flexion, anti-extension, lateral flexion, thoracic mobility, and bridge work — and picking one exercise from each. This prevents habituation: if you do the same three movements every day, your nervous system adapts and the activation effect diminishes. Rotating the selection keeps the stimulus fresh.',
  },
  {
    question: 'Can I choose yoga poses instead of gym exercises?',
    answer:
      'Yes. The tool includes yoga-based alternatives for each movement modality. Toggle the yoga option to get poses like bird-dog, boat pose, or supine twist instead of loaded exercises — useful on rest days, when gym access is limited, or when you prefer a movement-quality focus.',
  },
  {
    question: 'Is daily core activation safe to do every day?',
    answer:
      'Yes — core activation at this volume (3 exercises, bodyweight or lightly loaded, moderate reps) is low-intensity enough to be safe seven days a week. It is not core training, which requires more volume and intensity and should include rest days. Core activation is a primer, not a finisher, and the fatigue cost is minimal.',
  },
]

const faqData = faqStructuredData(coreFaqs)

export default function CoreActivationPage() {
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
        <PageTitle title="Daily Core Activation Generator" />

        <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
          <p className="text-sm leading-relaxed text-fg">
            Iron Volume&apos;s daily core activation generator gives you three targeted exercises
            each session, drawn from distinct movement modalities — rotation, flexion, extension,
            lateral flexion, and thoracic mobility — so you never double up on the same pattern two
            days running. The tool rotates the selection daily, keeping the stimulus fresh and
            preventing the habituation that makes long-standing core routines stop producing
            results.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            Core activation is different from core training. The goal here is priming the nervous
            system and establishing the bracing patterns you&apos;ll rely on during a main session,
            not accumulating fatigue. That is why each set is brief and rep counts are moderate —
            enough to wake up the stabilisers without loading the spine before it&apos;s ready.
            Spend five minutes on the daily set before your warm-up and the lifts that follow will
            feel more controlled.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            Athletes preparing for HYROX will find the core activation set especially useful: every
            HYROX station demands trunk stiffness under load, and a daily rotation-and-anti-rotation
            routine builds the midline endurance that protects you in the final run segments when
            fatigue starts to compromise form. Choose between exercises or yoga poses depending on
            how your body feels that morning.
          </p>
        </div>

        <CoreActivation />

        <div className="rounded-none bg-surface-2 p-6 dark:bg-ink-2">
          <h2 className="mb-3 text-lg font-semibold text-fg">About Core Modalities</h2>
          <div className="space-y-2 text-sm text-fg">
            <p>
              <strong>Rotation & Anti-Rotation:</strong> Control and resist twisting forces
            </p>
            <p>
              <strong>Flexion & Anti-Extension:</strong> Forward bending and resisting extension
            </p>
            <p>
              <strong>Extension & Anti-Flexion:</strong> Backward bending and resisting flexion
            </p>
            <p>
              <strong>Lateral Flexion & Anti-Lateral Flexion:</strong> Side bending and stability
            </p>
            <p>
              <strong>Thoracic Mobility:</strong> Upper spine movement and rotation
            </p>
            <p>
              <strong>Bridge Work:</strong> Hip extension and posterior chain activation
            </p>
          </div>
        </div>

        <section aria-labelledby="core-faq-heading" className="space-y-3">
          <h2 id="core-faq-heading" className="text-xl font-semibold text-fg dark:text-bone">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2">
            {coreFaqs.map((faq, i) => (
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
