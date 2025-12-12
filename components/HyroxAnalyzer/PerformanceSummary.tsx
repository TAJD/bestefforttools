'use client'

import React from 'react'
import { AthleteData } from '@/types/hyresult'
import { formatHourMinSec, formatMinSec, calculateAveragePace } from '@/lib/hyresultUtils'
import { Clock, Trophy, Footprints, Dumbbell } from 'lucide-react'

interface PerformanceSummaryProps {
  athleteData: AthleteData
  totalCompetitors: number
}

interface SummaryCardProps {
  icon: React.ReactNode
  title: string
  value: string
  subtitle: string
  highlight?: boolean
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  icon,
  title,
  value,
  subtitle,
  highlight = false,
}) => (
  <div
    className={`rounded-xl p-4 ${
      highlight
        ? 'border-2 border-verdigris bg-verdigris/10 dark:bg-verdigris/20'
        : 'border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
    }`}
  >
    <div className="mb-2 flex items-center gap-2">
      <div className="text-verdigris">{icon}</div>
      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</span>
    </div>
    <div className="font-mono text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</div>
    <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</div>
  </div>
)

const PerformanceSummary: React.FC<PerformanceSummaryProps> = ({
  athleteData,
  totalCompetitors,
}) => {
  const avgPace = calculateAveragePace(athleteData.runningTotal)

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <SummaryCard
        icon={<Clock className="h-5 w-5" />}
        title="Total Time"
        value={formatHourMinSec(athleteData.totalTime)}
        subtitle={`Rank #${athleteData.rank.toLocaleString()} of ${totalCompetitors.toLocaleString()}`}
        highlight
      />

      <SummaryCard
        icon={<Trophy className="h-5 w-5" />}
        title="Position"
        value={`#${athleteData.rank.toLocaleString()}`}
        subtitle={
          athleteData.ageGroupRank
            ? `#${athleteData.ageGroupRank} in ${athleteData.ageGroup || 'age group'}`
            : `of ${totalCompetitors.toLocaleString()} competitors`
        }
      />

      <SummaryCard
        icon={<Footprints className="h-5 w-5" />}
        title="Running Total"
        value={formatMinSec(athleteData.runningTotal)}
        subtitle={`Avg: ${formatMinSec(avgPace)}/km`}
      />

      <SummaryCard
        icon={<Dumbbell className="h-5 w-5" />}
        title="Workout Total"
        value={formatMinSec(athleteData.workoutTotal)}
        subtitle={`Roxzone: ${formatMinSec(athleteData.roxzoneTime)}`}
      />
    </div>
  )
}

export default PerformanceSummary
