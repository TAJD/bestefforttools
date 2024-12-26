import { 
  HyroxExercise, 
  SupplementaryExercise, 
  WorkoutParams, 
  GeneratedWorkout,
  WorkoutExercise 
} from '../types/hyrox';

export const TIME_BOXES = [
  { value: 6, label: '6 minutes', max_rounds: 2 },
  { value: 10, label: '10 minutes', max_rounds: 3 },
  { value: 15, label: '15 minutes', max_rounds: 3 },
  { value: 20, label: '20 minutes', max_rounds: 5 },
  { value: 30, label: '30 minutes', max_rounds: 8 },
] as const;

export const HYROX_EXERCISES: HyroxExercise[] = [
  { 
    id: 1, 
    name: 'SkiErg', 
    timePerUnit: 20, 
    unit: 'distance', 
    standardMeasure: 100,
    competitionDistance: 1000 
  },
  { 
    id: 2, 
    name: 'Sled Push', 
    timePerUnit: 15, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 50 
  },
  { 
    id: 3, 
    name: 'Sled Pull', 
    timePerUnit: 15, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 50 
  },
  { 
    id: 4, 
    name: 'Burpee Broad Jumps', 
    timePerUnit: 15, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 80 
  },
  { 
    id: 5, 
    name: 'Rowing', 
    timePerUnit: 45, 
    unit: 'distance', 
    standardMeasure: 100,
    competitionDistance: 1000 
  },
  { 
    id: 6, 
    name: 'Lunges', 
    timePerUnit: 10, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 100 
  },
  { 
    id: 7, 
    name: 'Wall Balls', 
    timePerUnit: 2, 
    unit: 'rep', 
    standardMeasure: 10,
    competitionDistance: 100 
  },
  { 
    id: 8, 
    name: 'Farmers Carry', 
    timePerUnit: 6, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 200 
  },
];

const RUNNING_EXERCISE: HyroxExercise = {
  id: 9,
  name: 'Running',
  timePerUnit: 6, // 6 seconds per 10m (roughly 10min/mile pace)
  unit: 'distance',
  standardMeasure: 50, // 50m increments
  competitionDistance: 1000
};

const getAdjacentExercises = (focusExercise: HyroxExercise): { prev: HyroxExercise | null, next: HyroxExercise | null } => {
  const focusIndex = HYROX_EXERCISES.findIndex(ex => ex.id === focusExercise.id);
  const prev = focusIndex > 0 ? HYROX_EXERCISES[focusIndex - 1] : null;
  const next = focusIndex < HYROX_EXERCISES.length - 1 ? HYROX_EXERCISES[focusIndex + 1] : null;
  return { prev, next };
};

const getRandomExercise = (excludeIds: number[]): HyroxExercise => {
  const availableExercises = HYROX_EXERCISES.filter(ex => !excludeIds.includes(ex.id));
  return availableExercises[Math.floor(Math.random() * availableExercises.length)];
};

const calculateExerciseUnits = (exercise: HyroxExercise, targetTimePerRound: number): number => {
  const maxUnitsForTime = Math.floor(targetTimePerRound / exercise.timePerUnit);
  const standardUnits = Math.ceil(maxUnitsForTime / exercise.standardMeasure);
  const units = Math.max(1, standardUnits) * exercise.standardMeasure;
  return Math.min(units, exercise.competitionDistance);
};

export function generateHyroxWorkout(params: WorkoutParams, isTriplet: boolean): GeneratedWorkout {
  let exercises: WorkoutExercise[] = [];
  const timeBox = TIME_BOXES.find(tb => tb.value === params.timePeriod);
  const maxRounds = timeBox ? timeBox.max_rounds : 3;
  const targetTimePerRound = (params.timePeriod * 60) / maxRounds;

  const timeDistribution = params.includeRunning 
    ? { running: 0.25, focus: isTriplet ? 0.3 : 0.45, other: isTriplet ? 0.225 : 0.55 } 
    : { focus: isTriplet ? 0.5 : 0.6, other: isTriplet ? 0.5 : 0.4 };

  if (params.includeRunning) {
    exercises.push({
      exercise: RUNNING_EXERCISE,
      units: calculateExerciseUnits(RUNNING_EXERCISE, targetTimePerRound * timeDistribution.running),
      estimatedTime: 0,
      actualUnits: 0
    });
  }

  exercises.push({
    exercise: params.focusExercise,
    units: calculateExerciseUnits(params.focusExercise, targetTimePerRound * timeDistribution.focus),
    estimatedTime: 0,
    actualUnits: 0
  });

  const { prev, next } = getAdjacentExercises(params.focusExercise);
  if (isTriplet) {
    if (prev) {
      exercises.push({
        exercise: prev,
        units: calculateExerciseUnits(prev, targetTimePerRound * timeDistribution.other),
        estimatedTime: 0,
        actualUnits: 0
      });
    } else {
      exercises.push({
        exercise: getRandomExercise([params.focusExercise.id]),
        units: calculateExerciseUnits(params.focusExercise, targetTimePerRound * timeDistribution.other),
        estimatedTime: 0,
        actualUnits: 0
      });
    }

    if (next) {
      exercises.push({
        exercise: next,
        units: calculateExerciseUnits(next, targetTimePerRound * timeDistribution.other),
        estimatedTime: 0,
        actualUnits: 0
      });
    } else {
      exercises.push({
        exercise: getRandomExercise([params.focusExercise.id]),
        units: calculateExerciseUnits(params.focusExercise, targetTimePerRound * timeDistribution.other),
        estimatedTime: 0,
        actualUnits: 0
      });
    }
  } else {
    if (next) {
      exercises.push({
        exercise: next,
        units: calculateExerciseUnits(next, targetTimePerRound * timeDistribution.other),
        estimatedTime: 0,
        actualUnits: 0
      });
    } else {
      exercises.push({
        exercise: getRandomExercise([params.focusExercise.id]),
        units: calculateExerciseUnits(params.focusExercise, targetTimePerRound * timeDistribution.other),
        estimatedTime: 0,
        actualUnits: 0
      });
    }
  }

  exercises = exercises.map(ex => {
    const estimatedTime = Math.round(ex.units * ex.exercise.timePerUnit);
    return {
      ...ex,
      estimatedTime,
      actualUnits: ex.units
    };
  });

  const timePerRound = exercises.reduce((total, ex) => total + ex.estimatedTime, 0);
  const minRounds = 2;
  const roundsBasedOnTime = Math.floor(params.timePeriod * 60 / timePerRound);
  const rounds = Math.min(maxRounds, Math.max(minRounds, roundsBasedOnTime));
  const totalTimeInSeconds = timePerRound * rounds;

  // Convert total time to minutes
  const totalTime = totalTimeInSeconds / 60;

  return {
    rounds,
    exercises,
    totalTime  // This is now in minutes
  };
}
