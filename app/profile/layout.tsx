import type { Metadata } from 'next'
import config from '@/config'

export const metadata: Metadata = {
  title: 'Profile | Iron Volume',
  description: 'Your local fitness profile — height, weight, age. Never sent to a server.',
  alternates: {
    canonical: `${config.appUrl}/profile`,
  },
  robots: { index: false, follow: true },
}

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children
}
