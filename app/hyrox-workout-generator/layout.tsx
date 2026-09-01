import { seoConfigs } from '@/lib/seoConfigs'
import {
  breadcrumbStructuredData,
  howToStructuredData,
  softwareApplicationStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { HYROX_GENERATOR_FAQS } from './faqs'

export const metadata = seoConfigs.hyroxworkouts

const structuredData = softwareApplicationStructuredData({
  name: 'HYROX Workout Generator',
  description:
    'Generate optimized HYROX training workouts with time-based algorithms. Practice transitions and build station endurance.',
  url: `${config.appUrl}/hyrox-workout-generator`,
  category: 'HYROX Training',
})

const howToData = howToStructuredData({
  name: 'How to Train HYROX Stations and Transitions',
  description:
    'Build HYROX-specific training sessions that target either race-day transitions or generic station combinations, scaled to a chosen race-distance percentage.',
  totalTime: 'PT45M',
  steps: [
    {
      name: 'Decide between Transition and Generic mode',
      text: 'Pick Transition Workouts to drill the actual race order — a chosen station and the movements either side of it. Pick Generic Workouts to mix any HYROX stations together for variety, when you want to train station-fitness without simulating the race.',
    },
    {
      name: 'Select your primary station',
      text: 'In Transition mode, choose the station you want to focus on (sled push, wall ball, burpee broad jumps, etc.). The generator pulls the adjacent stations and a running interval to mimic the race flow.',
    },
    {
      name: 'Set the race-distance percentage',
      text: 'Scale the prescribed reps and run distance to a percentage of the full race (25%, 50%, 75%, 100%). Lower percentages are right for early-week sessions; full race-distance is for peak-week simulations.',
    },
    {
      name: 'Pick your equipment in Generic mode',
      text: 'In Generic mode, tick the gear you actually have. The optimizer only selects HYROX stations whose required equipment you can hit — useful if your gym is short a sled or rower.',
    },
    {
      name: 'Run the workout and time your transitions',
      text: 'Treat each transition as part of the work, not rest. The generator outputs target splits per station, so you can compare your transitions to your steady-state station times and find where you actually lose time.',
    },
  ],
})

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'HYROX Workout Generator', url: `${config.appUrl}/hyrox-workout-generator` },
])

const faqData = faqStructuredData(HYROX_GENERATOR_FAQS)

export default function HyroxWorkoutsLayout({ children }: { children: React.ReactNode }) {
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
      {children}
    </>
  )
}
