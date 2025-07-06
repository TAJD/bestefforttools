import { HYROX_EXERCISES, RUNNING_EXERCISE } from './hyroxExerciseData.js';
import { debugLog, fisherYatesShuffle } from './utils.js';
import { solveWithGeneticAlgorithm } from './geneticAlgorithm.js';
function getPreviousOrRandomExercise(currentExerciseId) {
    const currentIndex = HYROX_EXERCISES.findIndex((ex) => ex.id === currentExerciseId);
    // If there's a previous exercise, return it
    if (currentIndex > 0) {
        return HYROX_EXERCISES[currentIndex - 1];
    }
    // Get all exercises except the current one and the next one
    const availableExercises = HYROX_EXERCISES.filter((ex, index) => index !== currentIndex && index !== (currentIndex + 1) % HYROX_EXERCISES.length);
    // Return a random exercise from the available ones
    return availableExercises[Math.floor(Math.random() * availableExercises.length)];
}
function getNextOrRandomExercise(currentExerciseId, previousExerciseId) {
    const currentIndex = HYROX_EXERCISES.findIndex((ex) => ex.id === currentExerciseId);
    // If there's a next exercise, return it
    if (currentIndex < HYROX_EXERCISES.length - 1) {
        const nextExercise = HYROX_EXERCISES[currentIndex + 1];
        // If next exercise isn't the previous exercise, return it
        if (nextExercise.id !== previousExerciseId) {
            return nextExercise;
        }
    }
    // Get all exercises except the current one and the previous one
    const availableExercises = HYROX_EXERCISES.filter((ex) => ex.id !== currentExerciseId && ex.id !== previousExerciseId);
    // Return a random exercise from the available ones
    return availableExercises[Math.floor(Math.random() * availableExercises.length)];
}
function selectRandomExercises(exercises, selectedExerciseId, count) {
    // Get all exercises except the selected one (if selectedExerciseId is -1, use all exercises)
    const availableExercises = selectedExerciseId === -1 ? exercises : exercises.filter((ex) => ex.id !== selectedExerciseId);
    // Shuffle the available exercises
    const shuffled = fisherYatesShuffle(availableExercises);
    // Return the first 'count' exercises
    return shuffled.slice(0, count);
}
function timePerDistance(exercise) {
    return exercise.timePerStandardMeasure / exercise.standardMeasure;
}
function calculateRoundTime(workout, estimatedTimePerPrimaryExercise) {
    return (estimatedTimePerPrimaryExercise +
        workout.reduce((acc, { exercise, multiplier }) => {
            return acc + timePerDistance(exercise) * exercise.standardMeasure * multiplier;
        }, 0));
}
function range(start, end, step = 1) {
    if (step === 0)
        throw new Error('Step cannot be zero');
    const length = Math.floor((end - start) / step) + 1;
    return Array.from({ length }, (_, i) => start + i * step);
}
function objectiveFunction(estimatedTimePerPrimaryExercise, exercises, rounds, multipliers, targetSeconds) {
    const roundTime = calculateRoundTime(exercises.map((exercise, i) => ({
        exercise,
        multiplier: multipliers[i],
    })), estimatedTimePerPrimaryExercise);
    const totalTime = roundTime * rounds;
    const timeDeviation = Math.abs(totalTime - targetSeconds);
    const balanceScore = calculateBalanceScore(multipliers);
    debugLog(`
    ----------------------------------------
    Workout Configuration:
    - Rounds: ${rounds}
    - Round time: ${roundTime}s
    - Total Time: ${Math.round(totalTime)}s
    - Target Time: ${targetSeconds}s
    - Time Deviation: ${Math.round(timeDeviation)}s (${Math.round((timeDeviation / targetSeconds) * 100)}%)
    - Balance Score: ${balanceScore.toFixed(2)}
    - Multipliers: [${multipliers.join(', ')}]
    ----------------------------------------
    `);
    return {
        rounds,
        multipliers,
        totalTime,
        timeDeviation,
        balanceScore,
    };
}
function iterateRanges(ranges, callback, current = []) {
    if (current.length === ranges.length) {
        callback(current);
        return;
    }
    const currentRange = ranges[current.length];
    for (const value of currentRange) {
        iterateRanges(ranges, callback, [...current, value]);
    }
}
function calculateBalanceScore(multipliers) {
    const avg = multipliers.reduce((a, b) => a + b, 0) / multipliers.length;
    return multipliers.reduce((acc, m) => acc + Math.abs(m - avg), 0);
}
function selectOptimalSolution(solutions) {
    // Filter solutions within 25% of target time (relaxed from 10%)
    const validSolutions = solutions.filter((s) => s.timeDeviation < s.totalTime * 0.25);
    if (process.env.NODE_ENV === 'development') {
        debugLog(`Generated ${solutions.length} total solutions`);
        debugLog(`Found ${validSolutions.length} valid solutions (within 25% of target)`);
    }
    // If no valid solutions, fall back to best available solution
    if (validSolutions.length === 0) {
        if (process.env.NODE_ENV === 'development') {
            debugLog('No valid solutions found, using best available solution by time deviation');
        }
        return solutions.sort((a, b) => a.timeDeviation - b.timeDeviation)[0];
    }
    // Sort by Pareto dominance: minimize both time deviation and balance score
    const optimal = validSolutions.sort((a, b) => a.timeDeviation + a.balanceScore - (b.timeDeviation + b.balanceScore))[0];
    if (process.env.NODE_ENV === 'development') {
        debugLog(`Selected optimal solution: ${Math.round(optimal.totalTime / 60)}min (${Math.round((optimal.timeDeviation / (optimal.totalTime - optimal.timeDeviation)) * 100)}% deviation)`);
    }
    return optimal;
}
function dimensionWorkout(exercise, multiplier) {
    const roundedAmount = multiplier * exercise.standardMeasure;
    return {
        name: exercise.name,
        amountPerRound: roundedAmount,
        unit: exercise.unit,
    };
}
export function generateHyroxGenericWorkout(selectedTimeBox, exerciseCount, availableExercises, restPeriodRound, running) {
    // Select random exercises from available pool
    const selectedExercises = selectRandomExercises(availableExercises, -1, exerciseCount);
    // Calculate estimated time per exercise (average across all exercises)
    const averageTimePerExercise = selectedExercises.reduce((acc, exercise) => {
        return acc + timePerDistance(exercise) * exercise.standardMeasure;
    }, 0) / selectedExercises.length;
    const initialExercises = running
        ? [...selectedExercises.map((exercise) => ({ exercise })), { exercise: RUNNING_EXERCISE }]
        : selectedExercises.map((exercise) => ({ exercise }));
    const optimalSolution = solveWithGeneticAlgorithm(initialExercises.map(({ exercise }) => exercise), selectedTimeBox.value, averageTimePerExercise + restPeriodRound, selectedTimeBox.max_rounds);
    const dimensionedExercises = initialExercises.map((ex, i) => dimensionWorkout(ex.exercise, optimalSolution.multipliers[i]));
    return {
        totalTimeRound: optimalSolution.totalTime / 60,
        exercises: dimensionedExercises,
        rounds: optimalSolution.rounds,
    };
}
export function generateHyroxTransitionWorkout(selectedTimeBox, selectedHyroxExercise, percentageRaceDistance, restPeriodRound, running, strictTransitions = true) {
    const estimatedTimePerPrimaryExercise = timePerDistance(selectedHyroxExercise) *
        selectedHyroxExercise.competitionDistance *
        percentageRaceDistance;
    let selectedExercises;
    if (strictTransitions) {
        const previousExercise = getPreviousOrRandomExercise(selectedHyroxExercise.id);
        const nextExercise = getNextOrRandomExercise(selectedHyroxExercise.id, previousExercise.id);
        selectedExercises = [previousExercise, nextExercise];
    }
    else {
        selectedExercises = selectRandomExercises(HYROX_EXERCISES, selectedHyroxExercise.id, 2);
    }
    const initialExercises = running
        ? [
            { exercise: selectedExercises[0] },
            { exercise: selectedExercises[1] },
            { exercise: RUNNING_EXERCISE },
        ]
        : [{ exercise: selectedExercises[0] }, { exercise: selectedExercises[1] }];
    const optimalSolution = solveWithGeneticAlgorithm(initialExercises.map(({ exercise }) => exercise), selectedTimeBox.value, estimatedTimePerPrimaryExercise + restPeriodRound, selectedTimeBox.max_rounds);
    const primaryExercise = dimensionWorkout(selectedHyroxExercise, (selectedHyroxExercise.competitionDistance * percentageRaceDistance) /
        selectedHyroxExercise.standardMeasure);
    const dimensionedExercises = initialExercises.map((ex, i) => dimensionWorkout(ex.exercise, optimalSolution.multipliers[i]));
    return {
        totalTimeRound: optimalSolution.totalTime / 60,
        exercises: [primaryExercise, ...dimensionedExercises],
        rounds: optimalSolution.rounds,
    };
}
