'use client'

import React, { useCallback } from 'react'
import { DistributionPoint } from '@/types/hyresult'
import { formatMinSec } from '@/lib/hyresultUtils'
import DistributionChart from './DistributionChart'

interface TimeSliderProps {
  label: string
  value: number // Time in seconds
  min: number
  max: number
  step?: number
  distribution?: DistributionPoint[]
  onChange: (value: number) => void
  showChart?: boolean
  chartHeight?: number
}

const TimeSlider: React.FC<TimeSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 5,
  distribution,
  onChange,
  showChart = true,
  chartHeight = 60,
}) => {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(parseInt(e.target.value, 10))
    },
    [onChange]
  )

  // Calculate percentage for gradient
  const percentage = ((value - min) / (max - min)) * 100

  return (
    <div className="space-y-2">
      {/* Label and value display */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <span className="rounded-md bg-verdigris/10 px-2 py-1 font-mono text-sm font-semibold text-verdigris dark:bg-verdigris/20">
          {formatMinSec(value)}
        </span>
      </div>

      {/* Slider */}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 dark:bg-gray-700"
          style={{
            background: `linear-gradient(to right, #64b6ac 0%, #64b6ac ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`,
          }}
        />
        {/* Min/max labels */}
        <div className="mt-1 flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{formatMinSec(min)}</span>
          <span>{formatMinSec(max)}</span>
        </div>
      </div>

      {/* Distribution chart */}
      {showChart && distribution && distribution.length > 0 && (
        <DistributionChart
          distribution={distribution}
          currentTime={value}
          height={chartHeight}
          showYouMarker={true}
        />
      )}
    </div>
  )
}

export default TimeSlider
