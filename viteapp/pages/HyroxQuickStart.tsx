import { QuickStartGuide } from '../components/QuickStartGuide'
import { STORAGE_KEYS } from '@/lib/storageKeys'
import { ListChecks, SlidersHorizontal, Play } from 'lucide-react'

export function HyroxQuickStart() {
  return (
    <QuickStartGuide
      eyebrow="/ How This Works"
      title="How This Works"
      subtitle="Three steps from picking a mode to a finished session."
      headingLevel="h2"
      storageKey={STORAGE_KEYS.hyroxQuickStart}
      showCta={false}
      steps={[
        {
          icon: ListChecks,
          title: 'Pick a mode',
          description: 'Match the tool to your goal — not sure? Start with Generic.',
        },
        {
          icon: SlidersHorizontal,
          title: 'Configure it',
          description: 'Set stations, equipment, and race-distance percentage in the modal.',
        },
        {
          icon: Play,
          title: 'Generate & go',
          description: 'Get your session instantly and run it — no setup required.',
        },
      ]}
    />
  )
}
