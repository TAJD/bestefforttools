/**
 * HYRESULT Data Types
 * Types for parsing and displaying HYROX race performance data from HYRESULT
 */

/** Single data point in a distribution array */
export interface DistributionPoint {
  t: number // Time in seconds
  c: number // Cumulative count of competitors at or below this time
  p: number // Percentile (0.0 to 1.0)
}

/** All distribution arrays from a HYRESULT event */
export interface EventDistributions {
  t_total: DistributionPoint[] // Total time distribution
  t_ra: DistributionPoint[] // Total running time distribution
  t_w1: DistributionPoint[] // SkiErg distribution
  t_w2: DistributionPoint[] // Sled Push distribution
  t_w3: DistributionPoint[] // Sled Pull distribution
  t_w4: DistributionPoint[] // Burpee Broad Jump distribution
  t_w5: DistributionPoint[] // Row distribution
  t_w6: DistributionPoint[] // Farmers Carry distribution
  t_w7: DistributionPoint[] // Sandbag Lunges distribution
  t_w8: DistributionPoint[] // Wall Balls distribution
}

/** Individual workout station times */
export interface WorkoutTimes {
  w1: number // SkiErg (seconds)
  w2: number // Sled Push (seconds)
  w3: number // Sled Pull (seconds)
  w4: number // Burpee Broad Jump (seconds)
  w5: number // Row (seconds)
  w6: number // Farmers Carry (seconds)
  w7: number // Sandbag Lunges (seconds)
  w8: number // Wall Balls (seconds)
}

/** Individual running lap times */
export interface RunningTimes {
  r1: number
  r2: number
  r3: number
  r4: number
  r5: number
  r6: number
  r7: number
  r8: number
}

/** Athlete-specific data from a HYRESULT event */
export interface AthleteData {
  name: string
  totalTime: number // Total race time in seconds
  runningTotal: number // Sum of all running times
  workoutTotal: number // Sum of all workout times
  roxzoneTime: number // Transition time (fixed, not adjustable)
  rank: number // Overall ranking
  ageGroupRank?: number // Ranking within age group
  ageGroup?: string // Age group category
  workoutTimes: WorkoutTimes
  runningTimes?: RunningTimes
}

/** Complete event data returned from the API */
export interface HyresultEventData {
  eventName: string
  eventDate: string
  eventLocation: string
  totalCompetitors: number
  distributions: EventDistributions
  athleteData: AthleteData
}

/** Preset event data (hardcoded sample data) */
export interface PresetEvent {
  id: string
  label: string
  description: string
  data: HyresultEventData
}

/** Station metadata for UI display */
export interface StationInfo {
  key: keyof WorkoutTimes
  name: string
  distributionKey: keyof EventDistributions
  minSeconds: number
  maxSeconds: number
}

/** Running configuration */
export interface RunningConfig {
  minPaceSeconds: number // Min pace per km in seconds (e.g., 180 = 3:00/km)
  maxPaceSeconds: number // Max pace per km in seconds (e.g., 420 = 7:00/km)
  totalDistance: number // Total running distance in km (8 for HYROX)
}

/** User-adjusted times for simulation */
export interface AdjustedTimes {
  runningPacePerKm: number // Pace in seconds per km
  workoutTimes: WorkoutTimes
}

/** Calculated performance result */
export interface PerformanceResult {
  totalTime: number
  percentile: number
  estimatedRank: number
  rankChange: number // Positive = improvement, negative = decline
}

/** Tier definition for analysis */
export interface PerformanceTier {
  name: string
  percentileMin: number
  percentileMax: number
  color: string
  description: string
}

/** Station constants with metadata */
export const STATION_INFO: StationInfo[] = [
  { key: 'w1', name: 'SkiErg', distributionKey: 't_w1', minSeconds: 180, maxSeconds: 420 },
  { key: 'w2', name: 'Sled Push', distributionKey: 't_w2', minSeconds: 60, maxSeconds: 240 },
  { key: 'w3', name: 'Sled Pull', distributionKey: 't_w3', minSeconds: 120, maxSeconds: 360 },
  {
    key: 'w4',
    name: 'Burpee Broad Jump',
    distributionKey: 't_w4',
    minSeconds: 120,
    maxSeconds: 420,
  },
  { key: 'w5', name: 'Row', distributionKey: 't_w5', minSeconds: 180, maxSeconds: 420 },
  { key: 'w6', name: 'Farmers Carry', distributionKey: 't_w6', minSeconds: 60, maxSeconds: 240 },
  { key: 'w7', name: 'Sandbag Lunges', distributionKey: 't_w7', minSeconds: 120, maxSeconds: 480 },
  { key: 'w8', name: 'Wall Balls', distributionKey: 't_w8', minSeconds: 120, maxSeconds: 420 },
]

/** Running configuration */
export const RUNNING_CONFIG: RunningConfig = {
  minPaceSeconds: 180, // 3:00/km
  maxPaceSeconds: 420, // 7:00/km
  totalDistance: 8, // 8km total
}

/** Performance tier definitions */
export const PERFORMANCE_TIERS: PerformanceTier[] = [
  { name: 'Elite', percentileMin: 0, percentileMax: 10, color: '#10b981', description: 'Top 10%' },
  {
    name: 'Competitive',
    percentileMin: 10,
    percentileMax: 25,
    color: '#06b6d4',
    description: 'Top 25%',
  },
  {
    name: 'Above Average',
    percentileMin: 25,
    percentileMax: 50,
    color: '#6366f1',
    description: 'Top 50%',
  },
  { name: 'Average', percentileMin: 50, percentileMax: 75, color: '#eab308', description: 'Top 75%' },
  {
    name: 'Finisher',
    percentileMin: 75,
    percentileMax: 100,
    color: '#ef4444',
    description: 'Completed',
  },
]
