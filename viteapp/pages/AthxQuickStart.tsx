import { QuickStartGuide } from '../components/QuickStartGuide'
import { STORAGE_KEYS } from '@/lib/storageKeys'
import { ClipboardList, Gauge, BarChart3 } from 'lucide-react'

export function AthxQuickStart() {
  return (
    <QuickStartGuide
      eyebrow="/ How This Works"
      title="How This Works"
      subtitle="Three steps from a blank form to your zone scores."
      headingLevel="h2"
      storageKey={STORAGE_KEYS.athxQuickStart}
      showCta={false}
      steps={[
        {
          icon: ClipboardList,
          title: 'Enter what you know',
          description: 'Partial scores are fine — strength, endurance, or MetCon alone all work.',
        },
        {
          icon: Gauge,
          title: 'Add MetCon (optional)',
          description: 'Splits or rates refine your estimate — leave it collapsed to skip.',
        },
        {
          icon: BarChart3,
          title: 'Read your scores',
          description: 'Zone scores and rank-sum update live as you type.',
        },
      ]}
    />
  )
}
