import { getSEOTags } from '@/lib/seo'
import { SettingsResetClient } from './SettingsResetClient'

export const metadata = getSEOTags({
  canonicalUrlRelative: '/settings/reset',
  robots: { index: false, follow: false },
})

export default function ResetPage() {
  return <SettingsResetClient />
}
