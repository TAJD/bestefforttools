import React from 'react'
import CoreActivation from '@/components/CoreActivation'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'
import { howToStructuredData, softwareApplicationStructuredData } from '@/lib/structuredData'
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
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        <PageTitle title="Core Activation" />

        {/* Description */}
        <div className="rounded-none border border-ink bg-bone p-4 dark:border-bone dark:bg-ink-2/50">
          <p className="text-sm text-fg">
            Activate your core with daily exercises targeting different movement patterns. Each day
            presents 3 exercises from distinct modality categories, ensuring comprehensive core
            engagement. Choose between exercises or yoga poses.
          </p>
        </div>

        <CoreActivation />

        {/* Additional info */}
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
      </div>
    </>
  )
}
