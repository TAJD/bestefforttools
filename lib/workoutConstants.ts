// Remove lucide-react imports

export type WorkoutFocus = 'total' | 'lower' | 'upper'
export type WorkoutType = 'couplet' | 'triplet' | 'totalreps'
export type ExerciseModality = 'time' | 'reps' | 'calories'
export type Equipment =
  | 'Dumbbell'
  | 'Kettlebell'
  | 'Barbell'
  | 'Body weight'
  | 'Assault bike'
  | 'Rower'
  | 'Ski-erg'
  | 'Medicine ball'
  | 'Roller'

export interface Exercise {
  name: string
  type: WorkoutFocus[]
  modality: ExerciseModality
  timePerStandardMeasure: number
  minUnits?: number
  maxUnits?: number
  icon: string // Changed from LucideIcon to string
  equipment?: Equipment
}

export interface TimeOption {
  value: number
  label: string
}

export const WORKOUT_CONFIG = {
  focusOptions: [
    { value: 'total', label: 'Total Body' },
    { value: 'upper', label: 'Upper Body' },
    { value: 'lower', label: 'Lower Body' },
  ],
  typeOptions: [
    { value: 'couplet', label: 'Couplet (2 movements)' },
    { value: 'triplet', label: 'Triplet (3 movements)' },
    { value: 'totalreps', label: 'Total Rep Goal' },
  ],
  timeOptions: Array.from({ length: 5 }, (_, i) => ({
    value: i + 4, // Starts at 4, ends at 8
    label: `${i + 4} minutes ${i + 4 === 4 ? '(quick)' : i + 4 === 6 ? '(moderate)' : i + 4 === 8 ? '(long)' : ''}`,
  })),
  totalRepsOptions: [
    { value: 50, label: '50 reps' },
    { value: 80, label: '80 reps' },
    { value: 100, label: '100 reps' },
    { value: 120, label: '120 reps' },
  ],
  equipmentOptions: [
    { value: 'Body weight', label: 'Body Weight' },
    { value: 'Dumbbell', label: 'Dumbbells' },
    { value: 'Kettlebell', label: 'Kettlebells' },
    { value: 'Barbell', label: 'Barbells' },
    { value: 'Assault bike', label: 'Assault Bike' },
    { value: 'Rower', label: 'Rower' },
    { value: 'Ski-erg', label: 'Ski Erg' },
    { value: 'Medicine ball', label: 'Medicine Ball' },
    { value: 'Roller', label: 'Roller' },
  ],
} as const

export const EXERCISES: Exercise[] = [
  {
    name: 'Push-ups',
    type: ['upper', 'total'],
    modality: 'reps',
    timePerStandardMeasure: 2,
    minUnits: 5,
    maxUnits: 20,
    icon: 'arrow-down-up',
    equipment: 'Body weight',
  },
  {
    name: 'Bicep Curls',
    type: ['upper'],
    modality: 'reps',
    timePerStandardMeasure: 2,
    minUnits: 8,
    maxUnits: 20,
    icon: 'dumbbell',
    equipment: 'Dumbbell',
  },
  {
    name: 'Squats',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerStandardMeasure: 2,
    minUnits: 10,
    maxUnits: 30,
    icon: 'dumbbell',
    equipment: 'Dumbbell',
  },
  {
    name: 'Burpees',
    type: ['total', 'upper', 'lower'],
    modality: 'reps',
    timePerStandardMeasure: 8,
    minUnits: 5,
    maxUnits: 15,
    icon: 'arrow-down-up',
    equipment: 'Body weight',
  },
  {
    name: 'Rower',
    type: ['total', 'upper', 'lower'],
    modality: 'calories',
    timePerStandardMeasure: 6,
    minUnits: 8,
    maxUnits: 20,
    icon: 'waves',
    equipment: 'Rower',
  },
  {
    name: 'Assault Bike',
    type: ['total', 'upper', 'lower'],
    modality: 'calories',
    timePerStandardMeasure: 5,
    minUnits: 8,
    maxUnits: 20,
    icon: 'bike',
    equipment: 'Assault bike',
  },
  {
    name: 'Ski-erg',
    type: ['total', 'upper'],
    modality: 'calories',
    timePerStandardMeasure: 5,
    minUnits: 8,
    maxUnits: 20,
    icon: 'mountain-snow',
    equipment: 'Ski-erg',
  },
  {
    name: 'Kettlebell Swings',
    type: ['total', 'upper', 'lower'],
    modality: 'reps',
    timePerStandardMeasure: 4,
    minUnits: 6,
    maxUnits: 12,
    icon: 'dumbbell',
    equipment: 'Kettlebell',
  },
  {
    name: 'Box Jumps',
    type: ['total', 'lower'],
    modality: 'reps',
    timePerStandardMeasure: 5,
    minUnits: 5,
    maxUnits: 15,
    icon: 'arrow-down-up',
    equipment: 'Body weight',
  },
  {
    name: 'Wall Balls',
    type: ['total', 'lower'],
    modality: 'reps',
    timePerStandardMeasure: 4,
    minUnits: 5,
    maxUnits: 15,
    icon: 'arrow-down-up',
    equipment: 'Medicine ball',
  },
  {
    name: 'Dumbbell Snatch',
    type: ['upper', 'total'],
    modality: 'reps',
    timePerStandardMeasure: 3,
    minUnits: 5,
    maxUnits: 15,
    icon: 'dumbbell',
    equipment: 'Dumbbell',
  },
  {
    name: 'Lunges',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerStandardMeasure: 3,
    minUnits: 10,
    maxUnits: 20,
    icon: 'arrow-down-up',
    equipment: 'Body weight',
  },
  {
    name: 'Kettlebell cleans',
    type: ['upper', 'total'],
    modality: 'reps',
    timePerStandardMeasure: 3,
    minUnits: 5,
    maxUnits: 8,
    icon: 'dumbbell',
    equipment: 'Kettlebell',
  },
  {
    name: 'Goblet Squats',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerStandardMeasure: 4,
    minUnits: 5,
    maxUnits: 12,
    icon: 'dumbbell',
    equipment: 'Kettlebell',
  },
  {
    name: 'Roll outs',
    type: ['upper', 'total', 'lower'],
    modality: 'reps',
    timePerStandardMeasure: 10,
    minUnits: 2,
    maxUnits: 5,
    icon: 'arrow-down-up',
    equipment: 'Roller',
  },
  {
    name: 'Rows',
    type: ['upper'],
    modality: 'reps',
    timePerStandardMeasure: 3,
    minUnits: 5,
    maxUnits: 12,
    icon: 'dumbbell',
    equipment: 'Dumbbell',
  },
  {
    name: 'Push Press',
    type: ['upper'],
    modality: 'reps',
    timePerStandardMeasure: 3,
    minUnits: 5,
    maxUnits: 12,
    icon: 'dumbbell',
    equipment: 'Dumbbell',
  },
  {
    name: 'Deadlifts',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerStandardMeasure: 4,
    minUnits: 5,
    maxUnits: 12,
    icon: 'dumbbell',
    equipment: 'Dumbbell',
  },
  {
    name: 'Thrusters',
    type: ['total', 'upper', 'lower'],
    modality: 'reps',
    timePerStandardMeasure: 4,
    minUnits: 5,
    maxUnits: 12,
    icon: 'dumbbell',
    equipment: 'Dumbbell',
  },
  {
    name: 'Mountain climbers',
    type: ['total'],
    modality: 'reps',
    timePerStandardMeasure: 2,
    minUnits: 10,
    maxUnits: 20,
    icon: 'arrow-down-up',
    equipment: 'Body weight',
  },
]

export interface WorkoutGenConfig {
  focus: WorkoutFocus
  targetTime: number // in seconds
  type: WorkoutType
  availableEquipment: Equipment[] // Add this line
}

export interface WorkoutMovement {
  exercise: Exercise
  units: number
}

export interface GeneratedWorkout {
  movements: WorkoutMovement[]
  rounds: number
  estimatedTime: number
}
