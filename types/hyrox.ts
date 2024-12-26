export type Unit = 'distance' | 'rep';

export interface HyroxExercise {
  id: number;
  name: string;
  timePerUnit: number;
  unit: Unit;
  standardMeasure: number;  
  competitionDistance: number;
}

export interface SupplementaryExercise {
  id: number;
  hyroxExerciseId: number;
  name: string;
  timePerUnit: number;
  unit: Unit;
}

export interface WorkoutParams {
  focusExercise: HyroxExercise;
  includeRunning: boolean;
  timePeriod: number;  // in minutes
  isDevelopment: boolean;  // true for development, false for transition
}

export interface WorkoutExercise {
  exercise: HyroxExercise | SupplementaryExercise;
  units: number;
  estimatedTime: number;
  actualUnits: number;  // Added field for actual distance/reps
}

export interface GeneratedWorkout {
  rounds: number;
  exercises: WorkoutExercise[];
  totalTime: number;
}
