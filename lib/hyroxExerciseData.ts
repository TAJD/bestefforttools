import { HyroxExercise, TimeBox } from '@/types/hyrox'

// Array order and id values are intentionally STABLE — share-link encoders persist
// exercise ids in URLs, so reordering or renumbering would silently break existing
// links. Use RACE_ORDERED_STATIONS (below) when you need official race sequence.
export const HYROX_EXERCISES: HyroxExercise[] = [
  {
    id: 1,
    name: 'SkiErg',
    raceOrder: 1,
    timePerStandardMeasure: 30,
    unit: 'distance',
    standardMeasure: 100,
    competitionDistance: 1000,
    upperLimit: 10,
    wodRoundBase: 200,
  },
  {
    id: 2,
    name: 'Sled Push',
    raceOrder: 2,
    timePerStandardMeasure: 30,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 50,
    upperLimit: 8,
    wodRoundBase: 25,
  },
  {
    id: 3,
    name: 'Sled Pull',
    raceOrder: 3,
    timePerStandardMeasure: 30,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 50,
    upperLimit: 8,
    wodRoundBase: 25,
  },
  {
    id: 4,
    name: 'Burpee Broad Jumps',
    raceOrder: 4,
    timePerStandardMeasure: 30,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 80,
    upperLimit: 8,
    wodRoundBase: 20,
  },
  {
    id: 5,
    name: 'Rowing',
    raceOrder: 5,
    timePerStandardMeasure: 30,
    unit: 'distance',
    standardMeasure: 100,
    competitionDistance: 1000,
    upperLimit: 10,
    wodRoundBase: 200,
  },
  {
    id: 6,
    name: 'Sandbag Lunges',
    raceOrder: 7, // Official order: Farmers Carry(6) → Sandbag Lunges(7) → Wall Balls(8)
    timePerStandardMeasure: 20,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 100,
    upperLimit: 10,
    wodRoundBase: 25,
  },
  {
    id: 7,
    name: 'Wall Balls',
    raceOrder: 8,
    timePerStandardMeasure: 30,
    unit: 'rep',
    standardMeasure: 10,
    competitionDistance: 100,
    upperLimit: 15,
    wodRoundBase: 15,
  },
  {
    id: 8,
    name: 'Farmers Carry',
    raceOrder: 6,
    timePerStandardMeasure: 12,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 200,
    upperLimit: 8,
    wodRoundBase: 50,
  },
]

/** The 8 stations sorted by official HYROX race position (raceOrder 1–8). */
export const RACE_ORDERED_STATIONS: HyroxExercise[] = [...HYROX_EXERCISES].sort(
  (a, b) => a.raceOrder - b.raceOrder
)

export const RUNNING_EXERCISE: HyroxExercise = {
  id: 9,
  name: 'Running',
  raceOrder: 0, // 0 = not a numbered race station
  timePerStandardMeasure: 15,
  unit: 'distance',
  standardMeasure: 50, // 50m increments
  competitionDistance: 1000,
  upperLimit: 15,
}

export const TIME_BOXES: TimeBox[] = [
  { value: 20, label: '20 minutes', max_rounds: 6 },
  { value: 30, label: '30 minutes', max_rounds: 8 },
  { value: 40, label: '40 minutes', max_rounds: 12 },
] as const
