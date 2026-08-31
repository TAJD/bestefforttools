import { seoConfigs } from '@/lib/seoConfigs'
import {
  breadcrumbStructuredData,
  softwareApplicationStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { ATHX_FAQS } from './faqs'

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

const faqData = faqStructuredData(ATHX_FAQS)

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
