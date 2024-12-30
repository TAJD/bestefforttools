import { 
  HyroxExercise, 
  DimensionedExercise,
  WorkoutSolution,
  TimeBox,
  HyroxWorkout
} from '../types/hyrox';

export const TIME_BOXES: TimeBox[] = [
  { value: 20, label: '20 minutes', max_rounds: 6 },
  { value: 30, label: '30 minutes', max_rounds: 8 },
  { value: 40, label: '40 minutes', max_rounds: 12 },
] as const;

export const HYROX_EXERCISES: HyroxExercise[] = [
  { 
    id: 1, 
    name: 'SkiErg', 
    timePerStandardMeasure: 20, 
    unit: 'distance', 
    standardMeasure: 100,
    competitionDistance: 1000,
    upperLimit: 10 
  },
  { 
    id: 2, 
    name: 'Sled Push', 
    timePerStandardMeasure: 15, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 50,
    upperLimit: 8
  },
  { 
    id: 3, 
    name: 'Sled Pull', 
    timePerStandardMeasure: 15, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 50,
    upperLimit: 8
  },
  { 
    id: 4, 
    name: 'Burpee Broad Jumps', 
    timePerStandardMeasure: 15, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 80,
    upperLimit: 8
  },
  { 
    id: 5, 
    name: 'Rowing', 
    timePerStandardMeasure: 45, 
    unit: 'distance', 
    standardMeasure: 100,
    competitionDistance: 1000,
    upperLimit: 10
  },
  { 
    id: 6, 
    name: 'Lunges', 
    timePerStandardMeasure: 10, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 100,
    upperLimit: 10
  },
  { 
    id: 7, 
    name: 'Wall Balls', 
    timePerStandardMeasure: 2, 
    unit: 'rep', 
    standardMeasure: 10,
    competitionDistance: 100,
    upperLimit: 15
  },
  { 
    id: 8, 
    name: 'Farmers Carry', 
    timePerStandardMeasure: 6, 
    unit: 'distance', 
    standardMeasure: 10,
    competitionDistance: 200,
    upperLimit: 8
  },
];

const RUNNING_EXERCISE: HyroxExercise = {
  id: 9,
  name: 'Running',
  timePerStandardMeasure: 7, 
  unit: 'distance',
  standardMeasure: 50, // 50m increments
  competitionDistance: 1000,
  upperLimit: 15
};

function getPreviousOrRandomExercise(currentExerciseId: number): HyroxExercise {
  const currentIndex = HYROX_EXERCISES.findIndex(ex => ex.id === currentExerciseId);
  
  // If there's a previous exercise, return it
  if (currentIndex > 0) {
    return HYROX_EXERCISES[currentIndex - 1];
  }
  
  // Get all exercises except the current one and the next one
  const availableExercises = HYROX_EXERCISES.filter((ex, index) => 
    index !== currentIndex && index !== (currentIndex + 1) % HYROX_EXERCISES.length
  );
  
  // Return a random exercise from the available ones
  return availableExercises[Math.floor(Math.random() * availableExercises.length)];
}

function getNextOrRandomExercise(currentExerciseId: number, previousExerciseId: number): HyroxExercise {
  const currentIndex = HYROX_EXERCISES.findIndex(ex => ex.id === currentExerciseId);
  
  // If there's a next exercise, return it
  if (currentIndex < HYROX_EXERCISES.length - 1) {
    const nextExercise = HYROX_EXERCISES[currentIndex + 1];
    // If next exercise isn't the previous exercise, return it
    if (nextExercise.id !== previousExerciseId) {
      return nextExercise;
    }
  }
  
  // Get all exercises except the current one and the previous one
  const availableExercises = HYROX_EXERCISES.filter(ex => 
    ex.id !== currentExerciseId && ex.id !== previousExerciseId
  );
  
  // Return a random exercise from the available ones
  return availableExercises[Math.floor(Math.random() * availableExercises.length)];
}

function timePerDistance( exercise: HyroxExercise ): number {
  return exercise.timePerStandardMeasure / exercise.standardMeasure;
}

function calculateRoundTime(
  workout: Array<{ exercise: HyroxExercise; multiplier: number }>,
  estimatedTimePerPrimaryExercise: number
): number {
  return estimatedTimePerPrimaryExercise + workout.reduce((acc, { exercise, multiplier }) => {
    return acc + timePerDistance(exercise) * exercise.standardMeasure * multiplier;
  }, 0);
}

function range(start: number, end: number, step: number = 1): number[] {
  if (step === 0) throw new Error('Step cannot be zero');
  const length = Math.floor((end - start) / step) + 1;
  return Array.from({ length }, (_, i) => start + (i * step));
}

function objectiveFunction(
  estimatedTimePerPrimaryExercise: number,
  exercises: HyroxExercise[],
  rounds: number,
  multipliers: number[],
  targetSeconds: number
): WorkoutSolution {
  const roundTime = calculateRoundTime(
    exercises.map((exercise, i) => ({
      exercise,
      multiplier: multipliers[i]
    })),
    estimatedTimePerPrimaryExercise
  );

  const totalTime = roundTime * rounds;
  const timeDeviation = Math.abs(totalTime - targetSeconds);
  const balanceScore = calculateBalanceScore(multipliers);

  console.log(`
    ----------------------------------------
    Workout Configuration:
    - Rounds: ${rounds}
    - Round time: ${roundTime}s
    - Total Time: ${Math.round(totalTime)}s
    - Target Time: ${targetSeconds}s
    - Time Deviation: ${Math.round(timeDeviation)}s (${Math.round((timeDeviation/targetSeconds) * 100)}%)
    - Balance Score: ${balanceScore.toFixed(2)}
    - Multipliers: [${multipliers.join(', ')}]
    ----------------------------------------
    `);

  
  return {
    rounds,
    multipliers,
    totalTime,
    timeDeviation,
    balanceScore
  }
}


function iterateRanges(
  ranges: number[][],
  callback: (values: number[]) => void,
  current: number[] = []
) {
  if (current.length === ranges.length) {
    callback(current);
    return;
  }
  
  const currentRange = ranges[current.length];
  for (const value of currentRange) {
    iterateRanges(ranges, callback, [...current, value]);
  }
}

function generateWorkoutSolutions(
  exercises: HyroxExercise[],
  targetTimeMinutes: number,
  estimatedTimePerPrimaryExercise: number,
  maxRounds: number
): WorkoutSolution[] {
  const solutions: WorkoutSolution[] = [];
  const targetSeconds = targetTimeMinutes * 60;
  const exerciseRanges = exercises.map(exercise => range(1, exercise.upperLimit));

  for (let rounds = 1; rounds <= maxRounds; rounds++) {
    iterateRanges(exerciseRanges, (multipliers) => {
      const solution = objectiveFunction(
        estimatedTimePerPrimaryExercise,
        exercises,
        rounds,
        multipliers,
        targetSeconds
      );
      solutions.push(solution);
    });
  }
  
  return solutions;
}

function calculateBalanceScore(multipliers: number[]): number {
  const avg = multipliers.reduce((a, b) => a + b, 0) / multipliers.length;
  return multipliers.reduce((acc, m) => acc + Math.abs(m - avg), 0);
}

function selectOptimalSolution(solutions: WorkoutSolution[]): WorkoutSolution {
  // Filter solutions within 10% of target time
  const validSolutions = solutions.filter(s => 
    s.timeDeviation < s.totalTime * 0.1
  );
  
  // Sort by Pareto dominance
  return validSolutions.sort((a, b) => 
    (a.timeDeviation + a.balanceScore) - (b.timeDeviation + b.balanceScore)
  )[0];
}


function dimensionWorkout(
  exercise: HyroxExercise, 
  multiplier: number
): DimensionedExercise {
  const roundedAmount = multiplier * exercise.standardMeasure;
  
  return {
    name: exercise.name,
    amountPerRound: roundedAmount,
    unit: exercise.unit
  };
}


export function generateHyroxTransitionWorkout(
  selectedTimeBox: TimeBox,
  selectedHyroxExercise: HyroxExercise,
  percentageRaceDistance: number,
  running: boolean
): HyroxWorkout {
  const estimatedTimePerPrimaryExercise = timePerDistance(selectedHyroxExercise) * 
    selectedHyroxExercise.competitionDistance * percentageRaceDistance;

  const previousExercise = getPreviousOrRandomExercise(selectedHyroxExercise.id);
  const nextExercise = getNextOrRandomExercise(selectedHyroxExercise.id, previousExercise.id);
  
  const initialExercises = running ? [
    { exercise: previousExercise },
    { exercise: nextExercise },
    { exercise: RUNNING_EXERCISE }
  ] : [
    { exercise: previousExercise },
    { exercise: nextExercise }
  ];

  const solutions = generateWorkoutSolutions(
    initialExercises.map(({ exercise }) => exercise),
    selectedTimeBox.value,
    estimatedTimePerPrimaryExercise,
    selectedTimeBox.max_rounds
  );
  
  const optimalSolution = selectOptimalSolution(solutions) || {
    rounds: 1,
    multipliers: Array(initialExercises.length + 1).fill(1.0),
    totalTime: selectedTimeBox.value * 60,
    timeDeviation: 0,
    balanceScore: 0
  };

  const primaryExercise = dimensionWorkout(
    selectedHyroxExercise,
    selectedHyroxExercise.competitionDistance * percentageRaceDistance / selectedHyroxExercise.standardMeasure
  );
  
  const dimensionedExercises = initialExercises.map((ex, i) => 
    dimensionWorkout(ex.exercise, optimalSolution.multipliers[i])
  );
  
  return {
    totalTimeRound: optimalSolution.totalTime / 60,
    exercises: [primaryExercise, ...dimensionedExercises],
    rounds: optimalSolution.rounds,
  };
}
