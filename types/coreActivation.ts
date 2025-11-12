// Core activation exercise types

export type ExerciseType = 'conventional' | 'yoga'

export type ModalityCategory =
  | 'Rotation'
  | 'Anti-Rotation'
  | 'Lateral Flexion'
  | 'Anti-Lateral Flexion'
  | 'Extension'
  | 'Anti-Extension'
  | 'Flexion'
  | 'Anti-Flexion'
  | 'Thoracic Mobility'
  | 'Bridge Work'

export interface CoreExercise {
  name: string
  modality: ModalityCategory
  type: ExerciseType
  yogaLink?: string // Optional link for yoga poses
}

export interface DailySelection {
  exercises: CoreExercise[]
  date: string
}
