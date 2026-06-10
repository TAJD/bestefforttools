import { seoConfigs } from '@/lib/seoConfigs'
import {
  breadcrumbStructuredData,
  softwareApplicationStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'

export const metadata = seoConfigs.athxBenchmark

const appData = softwareApplicationStructuredData({
  name: 'ATHX Benchmark Calculator',
  description:
    'Calculate your ATHX zone scores: strength total (strict press, back squat, deadlift), endurance distance (run/row), and MetCon X time. Free on Iron Volume.',
  url: `${config.appUrl}/athx-benchmark-calculator`,
  category: 'ATHX Training',
})

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'ATHX Benchmark Calculator', url: `${config.appUrl}/athx-benchmark-calculator` },
])

const faqData = faqStructuredData([
  {
    question: 'What is the ATHX benchmark calculator?',
    answer:
      'The ATHX benchmark calculator turns your strength numbers, run/row paces, and MetCon X rates into estimated ATHX zone scores — the same three metrics athletes are ranked on at a real ATHX event. Enter your 1RM lifts, paces, and metcon rates to see your strength total (kg), endurance distance (m), and MetCon X time (seconds).',
  },
  {
    question: 'How is the ATHX strength total calculated?',
    answer:
      'ATHX strength = press 1RM + squat 3RM load + deadlift 5RM load (sum of heaviest bars, not tonnage). If you only know your 1RM, the calculator estimates the rep-max load via the inverse Epley formula. Enter the rep-max directly if you know it for greater accuracy.',
  },
  {
    question: 'How is the endurance distance estimated?',
    answer:
      'The calculator simulates the full 22-minute alternating run / row test. It counts complete 750 m (individual) or 1,000 m (pro) segments, applies a small transition penalty between modalities, and calculates partial metres in the final segment.',
  },
  {
    question: 'What does the MetCon X time represent?',
    answer:
      'MetCon X is scored by time to complete seven stations. The calculator sums your per-station times — derived from rates you enter — and adds brief transition estimates. If the total exceeds 25 minutes, it reports 1,500 s (the cap). Enter known splits for more accuracy than rate-based estimates.',
  },
  {
    question: 'Why are some scores labeled as estimates or unverified?',
    answer:
      'The ATHX format is reconstructed from public information. Several details — including the exact lunge / burpee rep counts and the closing ski erg for the individual division — are not independently confirmed. The tool surfaces this uncertainty per zone rather than presenting guesses as fact.',
  },
])

export default function AthxBenchmarkLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appData) }}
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
