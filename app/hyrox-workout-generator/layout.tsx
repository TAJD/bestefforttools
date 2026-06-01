import { seoConfigs } from '@/lib/seoConfigs'
import {
  howToStructuredData,
  softwareApplicationStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'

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

const hyroxFaqs = [
  {
    question: 'What is a HYROX WOD?',
    answer:
      'A HYROX WOD (workout of the day) is a training session built around the eight official HYROX stations — ski erg, sled push, sled pull, burpee broad jumps, rowing, farmers carry, sandbag lunges, and wall balls — combined with running. Unlike generic conditioning workouts, a HYROX WOD is designed to mimic or reinforce the demands of race day: repeated transitions between high-intensity running and heavy functional work.',
  },
  {
    question: 'What is the difference between Transition and Generic mode?',
    answer:
      'Transition mode builds a mini race simulation: pick one focal station and the generator constructs a sequence with the adjacent stations from the race order plus a running interval, replicating how those movements feel in sequence on race day. Generic mode lets you mix any stations with the equipment you have, which is better for variety training and station conditioning without the cognitive overhead of race simulation.',
  },
  {
    question: 'How does the race-distance percentage slider work?',
    answer:
      "The slider scales all rep counts and run distances to a fraction of official race volumes — 25%, 50%, 75%, or 100%. Use 25–50% for mid-week accessory sessions and early-cycle training; 75–100% for specific prep weeks or peak testing. This makes periodizing across a full HYROX training cycle straightforward without manually recalculating every station's volume.",
  },
  {
    question: 'What equipment do I need for HYROX training?',
    answer:
      'In Generic mode, tick the equipment boxes to match what your gym has; the generator only selects stations whose required equipment you can actually hit. If your gym lacks a sled, untick it and the generator works around it. Transition mode requires whatever equipment the stations in your chosen transition sequence use.',
  },
  {
    question: 'Can I share a HYROX workout with my training partner?',
    answer:
      'Yes. Every generated workout can be shared as a link that encodes your settings — station selection, percentage, equipment, and random seed — so your training partner opens the same workout in their browser. Useful for remote training partners or for logging a specific session to repeat in future weeks.',
  },
]

const faqData = faqStructuredData(hyroxFaqs)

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      {children}
    </>
  )
}
