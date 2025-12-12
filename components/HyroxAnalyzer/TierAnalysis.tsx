'use client'

import React, { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts'
import { DistributionPoint } from '@/types/hyresult'
import { formatHourMinSec, getTierCutoffs, getPerformanceTier } from '@/lib/hyresultUtils'

interface TierAnalysisProps {
  distribution: DistributionPoint[]
  totalCompetitors: number
  currentTime?: number
  currentPercentile?: number
}

const TierAnalysis: React.FC<TierAnalysisProps> = ({
  distribution,
  totalCompetitors,
  currentTime,
  currentPercentile,
}) => {
  // Calculate tier cutoffs
  const tierData = useMemo(() => {
    const cutoffs = getTierCutoffs(distribution)

    return cutoffs.map(({ tier, cutoffTime }) => {
      const tierWidth = tier.percentileMax - tier.percentileMin
      const competitorsInTier = Math.round((tierWidth / 100) * totalCompetitors)

      return {
        name: tier.name,
        description: tier.description,
        color: tier.color,
        cutoffTime,
        competitorsInTier,
        percentileMin: tier.percentileMin,
        percentileMax: tier.percentileMax,
      }
    })
  }, [distribution, totalCompetitors])

  // Current tier
  const currentTier = currentPercentile !== undefined ? getPerformanceTier(currentPercentile) : null

  return (
    <div className="space-y-6">
      {/* Tier breakdown table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                Tier
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                Percentile
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                Cutoff Time
              </th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-600 dark:text-gray-400">
                Competitors
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-900">
            {tierData.map((tier) => {
              const isCurrentTier = currentTier?.name === tier.name

              return (
                <tr
                  key={tier.name}
                  className={`transition-colors ${
                    isCurrentTier
                      ? 'bg-verdigris/10 dark:bg-verdigris/20'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: tier.color }}
                      />
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {tier.name}
                      </span>
                      {isCurrentTier && (
                        <span className="rounded-full bg-verdigris px-2 py-0.5 text-xs font-medium text-white">
                          YOU
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {tier.description}
                  </td>
                  <td className="px-4 py-3 font-mono text-sm text-gray-900 dark:text-gray-100">
                    {tier.cutoffTime > 0 ? `< ${formatHourMinSec(tier.cutoffTime)}` : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-gray-600 dark:text-gray-400">
                    ~{tier.competitorsInTier.toLocaleString()}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Visual bar chart of tier distribution */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <h4 className="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">
          Competitor Distribution by Tier
        </h4>
        <div style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={tierData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
            >
              <XAxis type="number" tickFormatter={(value) => value.toLocaleString()} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value: number) => [value.toLocaleString(), 'Competitors']}
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#e5e7eb',
                }}
              />
              <Bar dataKey="competitorsInTier" radius={[0, 4, 4, 0]}>
                {tierData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    opacity={currentTier?.name === entry.name ? 1 : 0.7}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Current position insight */}
      {currentTime && currentPercentile !== undefined && currentTier && (
        <div
          className="rounded-xl p-4"
          style={{ backgroundColor: `${currentTier.color}15`, borderColor: currentTier.color }}
        >
          <div className="flex items-start gap-3">
            <div
              className="mt-1 h-4 w-4 flex-shrink-0 rounded-full"
              style={{ backgroundColor: currentTier.color }}
            />
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                Your time of {formatHourMinSec(currentTime)} places you in the{' '}
                <span style={{ color: currentTier.color }}>{currentTier.name}</span> tier
              </p>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                You&apos;re in the {currentTier.description.toLowerCase()} of finishers.
                {currentPercentile < 0.5
                  ? " Great performance!"
                  : " Keep training to move up!"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TierAnalysis
