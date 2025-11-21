import React from 'react'
import CoreActivation from '@/components/CoreActivation'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'
import { softwareApplicationStructuredData } from '@/lib/structuredData'
import config from '@/config'

export const metadata = seoConfigs.coreActivation

const structuredData = softwareApplicationStructuredData({
  name: 'Core Activation Tool',
  description:
    'Daily core exercises targeting different movement patterns. 3 exercises from distinct modality categories for comprehensive core engagement.',
  url: `${config.appUrl}/core-activation`,
  category: 'Core Training',
})

export default function CoreActivationPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        <PageTitle title="Core Activation" />

        {/* Description */}
        <div className="rounded-lg border border-verdigris bg-powder p-4 dark:border-gray-600 dark:bg-gray-700/50">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Activate your core with daily exercises targeting different movement patterns. Each day
            presents 3 exercises from distinct modality categories, ensuring comprehensive core
            engagement. Choose between conventional exercises or yoga poses.
          </p>
        </div>

        <CoreActivation />

        {/* Additional info */}
        <div className="rounded-lg bg-celeste p-6 dark:bg-gray-800">
          <h3 className="mb-3 text-lg font-semibold text-paynes dark:text-gray-100">
            About Core Modalities
          </h3>
          <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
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
