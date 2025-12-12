'use client'

import React, { useState, useMemo, useCallback } from 'react'
import {
  HyresultEventData,
  WorkoutTimes,
  AdjustedTimes,
  STATION_INFO,
  RUNNING_CONFIG,
} from '@/types/hyresult'
import {
  calculatePerformance,
  calculatePercentile,
  calculateAveragePace,
} from '@/lib/hyresultUtils'
import EventLoader from './EventLoader'
import PerformanceSummary from './PerformanceSummary'
import TimeSlider from './TimeSlider'
import ResultsComparison from './ResultsComparison'
import TierAnalysis from './TierAnalysis'
import { RotateCcw, ChevronDown, ChevronUp } from 'lucide-react'

interface HyroxAnalyzerProps {
  initialPresetId?: string
}

const HyroxAnalyzer: React.FC<HyroxAnalyzerProps> = ({ initialPresetId }) => {
  // Event data state
  const [eventData, setEventData] = useState<HyresultEventData | null>(null)

  // Adjusted times state
  const [adjustedTimes, setAdjustedTimes] = useState<AdjustedTimes | null>(null)

  // UI state
  const [showAllStations, setShowAllStations] = useState(false)

  // Handle event loaded
  const handleEventLoaded = useCallback((data: HyresultEventData) => {
    setEventData(data)

    // Initialize adjusted times to original values
    const avgPace = calculateAveragePace(data.athleteData.runningTotal)
    setAdjustedTimes({
      runningPacePerKm: avgPace,
      workoutTimes: { ...data.athleteData.workoutTimes },
    })
  }, [])

  // Reset to original times
  const handleReset = useCallback(() => {
    if (!eventData) return

    const avgPace = calculateAveragePace(eventData.athleteData.runningTotal)
    setAdjustedTimes({
      runningPacePerKm: avgPace,
      workoutTimes: { ...eventData.athleteData.workoutTimes },
    })
  }, [eventData])

  // Handle running pace change
  const handleRunningPaceChange = useCallback((value: number) => {
    setAdjustedTimes((prev) =>
      prev
        ? {
            ...prev,
            runningPacePerKm: value,
          }
        : null
    )
  }, [])

  // Handle workout time change
  const handleWorkoutTimeChange = useCallback((station: keyof WorkoutTimes, value: number) => {
    setAdjustedTimes((prev) =>
      prev
        ? {
            ...prev,
            workoutTimes: {
              ...prev.workoutTimes,
              [station]: value,
            },
          }
        : null
    )
  }, [])

  // Calculate original percentile
  const originalPercentile = useMemo(() => {
    if (!eventData) return 0
    return calculatePercentile(eventData.athleteData.totalTime, eventData.distributions.t_total)
  }, [eventData])

  // Calculate adjusted performance
  const adjustedPerformance = useMemo(() => {
    if (!eventData || !adjustedTimes) return null

    return calculatePerformance(
      adjustedTimes,
      eventData.athleteData.roxzoneTime,
      eventData.athleteData.rank,
      eventData.totalCompetitors,
      eventData.distributions.t_total
    )
  }, [eventData, adjustedTimes])

  // Check if times have been modified
  const hasChanges = useMemo(() => {
    if (!eventData || !adjustedTimes) return false

    const originalPace = calculateAveragePace(eventData.athleteData.runningTotal)
    if (Math.abs(adjustedTimes.runningPacePerKm - originalPace) > 1) return true

    for (const key of Object.keys(adjustedTimes.workoutTimes) as (keyof WorkoutTimes)[]) {
      if (adjustedTimes.workoutTimes[key] !== eventData.athleteData.workoutTimes[key]) {
        return true
      }
    }

    return false
  }, [eventData, adjustedTimes])

  // Stations to show (first 4 or all)
  const visibleStations = showAllStations ? STATION_INFO : STATION_INFO.slice(0, 4)

  return (
    <div className="space-y-8">
      {/* Event Loader */}
      <EventLoader onEventLoaded={handleEventLoaded} initialPresetId={initialPresetId} />

      {/* Main content - only show when event is loaded */}
      {eventData && adjustedTimes && (
        <>
          {/* Event header */}
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {eventData.eventName}
            </h2>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              {eventData.athleteData.name} • {eventData.eventLocation}
            </p>
          </div>

          {/* Performance Summary */}
          <PerformanceSummary
            athleteData={eventData.athleteData}
            totalCompetitors={eventData.totalCompetitors}
          />

          {/* Control Panel */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Adjust Your Times
              </h3>
              {hasChanges && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              )}
            </div>

            {/* Running pace slider */}
            <div className="mb-8">
              <TimeSlider
                label="Running Pace (per km)"
                value={adjustedTimes.runningPacePerKm}
                min={RUNNING_CONFIG.minPaceSeconds}
                max={RUNNING_CONFIG.maxPaceSeconds}
                step={5}
                distribution={eventData.distributions.t_ra}
                onChange={handleRunningPaceChange}
                chartHeight={80}
              />
            </div>

            {/* Workout station sliders */}
            <div className="space-y-6">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Workout Stations
              </h4>

              <div className="grid gap-6 sm:grid-cols-2">
                {visibleStations.map((station) => (
                  <TimeSlider
                    key={station.key}
                    label={station.name}
                    value={adjustedTimes.workoutTimes[station.key]}
                    min={station.minSeconds}
                    max={station.maxSeconds}
                    step={5}
                    distribution={eventData.distributions[station.distributionKey]}
                    onChange={(value) => handleWorkoutTimeChange(station.key, value)}
                    chartHeight={60}
                  />
                ))}
              </div>

              {/* Show more/less button */}
              {STATION_INFO.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllStations(!showAllStations)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
                >
                  {showAllStations ? (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      Show fewer stations
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-4 w-4" />
                      Show all {STATION_INFO.length} stations
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Results Comparison */}
          {adjustedPerformance && (
            <ResultsComparison
              original={{
                totalTime: eventData.athleteData.totalTime,
                rank: eventData.athleteData.rank,
                percentile: originalPercentile,
              }}
              adjusted={adjustedPerformance}
              totalCompetitors={eventData.totalCompetitors}
            />
          )}

          {/* Tier Analysis */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-6 text-lg font-semibold text-gray-900 dark:text-gray-100">
              Performance Tiers
            </h3>
            <TierAnalysis
              distribution={eventData.distributions.t_total}
              totalCompetitors={eventData.totalCompetitors}
              currentTime={adjustedPerformance?.totalTime}
              currentPercentile={adjustedPerformance?.percentile}
            />
          </div>
        </>
      )}
    </div>
  )
}

export default HyroxAnalyzer
