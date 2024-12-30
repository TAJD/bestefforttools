import WorkoutTimerApp from '@/components/WorkoutTimerApp'
import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'

export const metadata = getSEOTags({
  title: 'Timer',
  description: 'Rounds, EMOM, AMRAP and Tabata timers.',
  openGraph: {
    url: config.appUrl + '/timer',
  },
  canonicalUrlRelative: '/timer',
  keywords: [
    'timer',
    'rounds',
    'emom',
    'amrap',
    'tabata',
    'Tabata timer',
    'AMRAP timer',
    'EMOM timer',
    'Rounds timer',
    'WOD timer',
    'Timer',
    'Free timer',
    'Free Crossfit timer',
    'Crossfit timer',
    'Crossfit',
    'Hyrox',
    'Hyrox timer',
  ],
})

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Timer" />
        <WorkoutTimerApp />
      </div>
    </>
  )
}
