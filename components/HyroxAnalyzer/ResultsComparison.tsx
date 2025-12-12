'use client'

import React from 'react'
import { PerformanceResult } from '@/types/hyresult'
import { formatHourMinSec, getPerformanceTier } from '@/lib/hyresultUtils'
import { ArrowUp, ArrowDown, Minus } from 'lucide-react'

interface ResultsComparisonProps {
  original: {
    totalTime: number
    rank: number
    percentile: number
  }
  adjusted: PerformanceResult
  totalCompetitors: number
}

interface ResultCardProps {
  title: string
  totalTime: number
  rank: number
  percentile: number
  totalCompetitors: number
  isOriginal?: boolean
  rankChange?: number
}

const ResultCard: React.FC<ResultCardProps> = ({
  title,
  totalTime,
  rank,
  percentile,
  totalCompetitors,
  isOriginal = false,
  rankChange,
}) => {
  const tier = getPerformanceTier(percentile)
  const percentileDisplay = Math.round(percentile * 100)

  // Determine border color based on rank change
  let borderClass = 'border-gray-200 dark:border-gray-700'
  if (!isOriginal && rankChange !== undefined) {
    if (rankChange > 0) borderClass = 'border-green-500 dark:border-green-400'
    else if (rankChange < 0) borderClass = 'border-red-500 dark:border-red-400'
  }

  return (
    <div
      className={`rounded-xl border-2 p-4 ${borderClass} ${
        isOriginal ? 'opacity-75' : ''
      } bg-white dark:bg-gray-800`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
        {!isOriginal && rankChange !== undefined && rankChange !== 0 && (
          <div
            className={`flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium ${
              rankChange > 0
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}
          >
            {rankChange > 0 ? (
              <>
                <ArrowUp className="h-4 w-4" />
                {rankChange} places better
              </>
            ) : (
              <>
                <ArrowDown className="h-4 w-4" />
                {Math.abs(rankChange)} places worse
              </>
            )}
          </div>
        )}
        {!isOriginal && rankChange === 0 && (
          <div className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-sm font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-400">
            <Minus className="h-4 w-4" />
            No change
          </div>
        )}
      </div>

      {/* Time display */}
      <div className="mb-4 font-mono text-3xl font-bold text-gray-900 dark:text-gray-100">
        {formatHourMinSec(totalTime)}
      </div>

      {/* Rank and percentile */}
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-gray-600 dark:text-gray-400">
          Rank #{rank.toLocaleString()} of {totalCompetitors.toLocaleString()}
        </span>
        <span
          className="rounded-full px-2 py-1 text-xs font-medium"
          style={{ backgroundColor: `${tier.color}20`, color: tier.color }}
        >
          {tier.name}
        </span>
      </div>

      {/* Percentile bar */}
      <div className="space-y-1">
        <div className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${100 - percentileDisplay}%`,
              background: `linear-gradient(to right, #10b981, #eab308, #ef4444)`,
            }}
          />
        </div>
        <div className="text-right text-xs text-gray-500 dark:text-gray-400">
          Top {percentileDisplay}%
        </div>
      </div>
    </div>
  )
}

const ResultsComparison: React.FC<ResultsComparisonProps> = ({
  original,
  adjusted,
  totalCompetitors,
}) => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <ResultCard
        title="Original Performance"
        totalTime={original.totalTime}
        rank={original.rank}
        percentile={original.percentile}
        totalCompetitors={totalCompetitors}
        isOriginal
      />

      <ResultCard
        title="Adjusted Performance"
        totalTime={adjusted.totalTime}
        rank={adjusted.estimatedRank}
        percentile={adjusted.percentile}
        totalCompetitors={totalCompetitors}
        rankChange={adjusted.rankChange}
      />
    </div>
  )
}

export default ResultsComparison
