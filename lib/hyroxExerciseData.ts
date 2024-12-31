import { HyroxExercise, TimeBox } from '@/types/hyrox'

export const HYROX_EXERCISES: HyroxExercise[] = [
  {
    id: 1,
    name: 'SkiErg',
    timePerStandardMeasure: 30,
    unit: 'distance',
    standardMeasure: 100,
    competitionDistance: 1000,
    upperLimit: 10,
  },
  {
    id: 2,
    name: 'Sled Push',
    timePerStandardMeasure: 30,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 50,
    upperLimit: 8,
  },
  {
    id: 3,
    name: 'Sled Pull',
    timePerStandardMeasure: 30,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 50,
    upperLimit: 8,
  },
  {
    id: 4,
    name: 'Burpee Broad Jumps',
    timePerStandardMeasure: 30,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 80,
    upperLimit: 8,
  },
  {
    id: 5,
    name: 'Rowing',
    timePerStandardMeasure: 45,
    unit: 'distance',
    standardMeasure: 100,
    competitionDistance: 1000,
    upperLimit: 10,
  },
  {
    id: 6,
    name: 'Lunges',
    timePerStandardMeasure: 20,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 100,
    upperLimit: 10,
  },
  {
    id: 7,
    name: 'Wall Balls',
    timePerStandardMeasure: 4,
    unit: 'rep',
    standardMeasure: 10,
    competitionDistance: 100,
    upperLimit: 15,
  },
  {
    id: 8,
    name: 'Farmers Carry',
    timePerStandardMeasure: 12,
    unit: 'distance',
    standardMeasure: 10,
    competitionDistance: 200,
    upperLimit: 8,
  },
]

export const RUNNING_EXERCISE: HyroxExercise = {
  id: 9,
  name: 'Running',
  timePerStandardMeasure: 10,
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
