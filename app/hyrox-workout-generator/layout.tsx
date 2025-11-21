import { seoConfigs } from '@/lib/seoConfigs'
import { softwareApplicationStructuredData } from '@/lib/structuredData'
import config from '@/config'

export const metadata = seoConfigs.hyroxworkouts

const structuredData = softwareApplicationStructuredData({
  name: 'HYROX Workout Generator',
  description:
    'Generate optimized HYROX training workouts with time-based algorithms. Practice transitions and build station endurance.',
  url: `${config.appUrl}/hyrox-workout-generator`,
  category: 'HYROX Training',
})

export default function HyroxWorkoutsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {children}
    </>
  )
}
