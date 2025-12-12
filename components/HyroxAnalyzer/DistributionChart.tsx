'use client'

import React, { useMemo } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip,
} from 'recharts'
import { DistributionPoint } from '@/types/hyresult'
import { formatMinSec } from '@/lib/hyresultUtils'

interface DistributionChartProps {
  distribution: DistributionPoint[]
  currentTime: number
  label?: string
  height?: number
  showYouMarker?: boolean
}

interface ChartDataPoint {
  time: number
  timeLabel: string
  density: number
  percentile: number
}

const DistributionChart: React.FC<DistributionChartProps> = ({
  distribution,
  currentTime,
  label,
  height = 80,
  showYouMarker = true,
}) => {
  // Transform distribution data for Recharts
  const chartData = useMemo((): ChartDataPoint[] => {
    if (!distribution || distribution.length === 0) return []

    // Sort by time
    const sorted = [...distribution].sort((a, b) => a.t - b.t)

    // Calculate density from cumulative counts
    return sorted.map((point, index) => {
      const prevCount = index > 0 ? sorted[index - 1].c : 0
      const density = point.c - prevCount

      return {
        time: point.t,
        timeLabel: formatMinSec(point.t),
        density: Math.max(0, density),
        percentile: point.p,
      }
    })
  }, [distribution])

  // Get min/max times for domain
  const { minTime, maxTime } = useMemo(() => {
    if (chartData.length === 0) return { minTime: 0, maxTime: 600 }
    return {
      minTime: chartData[0].time,
      maxTime: chartData[chartData.length - 1].time,
    }
  }, [chartData])

  if (chartData.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700"
        style={{ height }}
      >
        <span className="text-sm text-gray-500 dark:text-gray-400">No distribution data</span>
      </div>
    )
  }

  return (
    <div className="relative w-full" style={{ height }}>
      {label && (
        <div className="absolute left-2 top-1 z-10 text-xs font-medium text-gray-600 dark:text-gray-300">
          {label}
        </div>
      )}

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
          <defs>
            <linearGradient id="densityGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#eab308" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#eab308" stopOpacity={0.1} />
            </linearGradient>
          </defs>

          <XAxis
            dataKey="time"
            type="number"
            domain={[minTime, maxTime]}
            tickFormatter={(value) => formatMinSec(value)}
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            axisLine={{ stroke: '#374151' }}
            tickLine={{ stroke: '#374151' }}
            interval="preserveStartEnd"
            tickCount={5}
          />

          <YAxis hide domain={[0, 'auto']} />

          <Tooltip
            formatter={(value: number, name: string) => {
              if (name === 'density') return [value, 'Competitors']
              return [value, name]
            }}
            labelFormatter={(label) => formatMinSec(label as number)}
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#e5e7eb',
            }}
          />

          <Area
            type="monotone"
            dataKey="density"
            stroke="#eab308"
            strokeWidth={2}
            fill="url(#densityGradient)"
            isAnimationActive={false}
          />

          {/* "YOU" marker - vertical line at current time */}
          {showYouMarker && currentTime >= minTime && currentTime <= maxTime && (
            <ReferenceLine
              x={currentTime}
              stroke="#10b981"
              strokeWidth={2}
              strokeDasharray="4 2"
              label={{
                value: 'YOU',
                position: 'top',
                fill: '#10b981',
                fontSize: 11,
                fontWeight: 'bold',
              }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default DistributionChart
