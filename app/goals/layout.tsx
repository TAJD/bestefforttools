import type { Metadata } from 'next'
import config from '@/config'

export const metadata: Metadata = {
  title: 'Goals | Iron Volume',
  description:
    'Set weekly session, monthly volume, and streak targets. Progress bars hydrate from local history — no account, no cloud.',
  alternates: {
    canonical: `${config.appUrl}/goals`,
  },
  // Personal data — keep it out of search indexes.
  robots: { index: false, follow: true },
}

export default function GoalsLayout({ children }: { children: React.ReactNode }) {
  return children
}
