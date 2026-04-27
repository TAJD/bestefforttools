import type { Metadata } from 'next'
import config from '@/config'

export const metadata: Metadata = {
  title: 'Workout History | Iron Volume',
  description:
    'See your recent workouts, current and longest streak, and a 30-day activity chart. Built from local history — no account required.',
  alternates: {
    canonical: `${config.appUrl}/history`,
  },
  // Personal data — keep it out of search indexes.
  robots: { index: false, follow: false },
}

export default function HistoryLayout({ children }: { children: React.ReactNode }) {
  return children
}
