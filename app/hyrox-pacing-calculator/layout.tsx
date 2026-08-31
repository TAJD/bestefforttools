import { seoConfigs } from '@/lib/seoConfigs'
import {
  breadcrumbStructuredData,
  softwareApplicationStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { PACING_FAQS } from './faqs'

export const metadata = seoConfigs.hyroxPacing

const appData = softwareApplicationStructuredData({
  name: 'HYROX Pacing Calculator',
  description:
    'Calculate race-day per-segment split targets for HYROX. Enter your goal time and division to get a full 16-segment pacing plan with pace targets.',
  url: `${config.appUrl}/hyrox-pacing-calculator`,
  category: 'HYROX Training',
})

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'HYROX Workout Generator', url: `${config.appUrl}/hyrox-workout-generator` },
  { name: 'HYROX Pacing Calculator', url: `${config.appUrl}/hyrox-pacing-calculator` },
])

const faqData = faqStructuredData(PACING_FAQS)

export default function HyroxPacingLayout({ children }: { children: React.ReactNode }) {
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
