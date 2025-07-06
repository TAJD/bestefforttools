"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const hyroxWorkoutGenerator_js_1 = require("../lib/hyroxWorkoutGenerator.js");
const hyroxExerciseData_js_1 = require("../lib/hyroxExerciseData.js");
// Standalone script to generate and print sample workouts
function printWorkout(title, config) {
    console.log(`\n--- ${title} ---`);
    console.log(`Configuration: ${config.timeBox.value} mins, ${config.exerciseCount} exercises, Running: ${config.running}, Rest: ${config.restPeriod}s`);
    const workout = (0, hyroxWorkoutGenerator_js_1.generateHyroxGenericWorkout)(config.timeBox, config.exerciseCount, hyroxExerciseData_js_1.HYROX_EXERCISES, config.restPeriod, config.running);
    console.log(`Generated Workout (${Math.round(workout.totalTimeRound)} mins):`);
    console.log(`Rounds: ${workout.rounds}`);
    workout.exercises.forEach((ex) => {
        console.log(`- ${ex.name}: ${ex.amountPerRound} ${ex.unit}`);
    });
    console.log('---------------------\n');
}
// --- Test Cases ---
const timeBox30 = { value: 30, label: '30 mins', max_rounds: 6 };
const timeBox60 = { value: 60, label: '60 mins', max_rounds: 10 };
// Test Case 1: Short workout, 3 exercises, no running
printWorkout('Short Workout, No Running', {
    timeBox: timeBox30,
    exerciseCount: 3,
    running: false,
    restPeriod: 60,
});
// Test Case 2: Long workout, 5 exercises, with running
printWorkout('Long Workout, With Running', {
    timeBox: timeBox60,
    exerciseCount: 5,
    running: true,
    restPeriod: 90,
});
// Test Case 3: Medium workout, 4 exercises, no running, short rest
printWorkout('Medium Workout, Short Rest', {
    timeBox: { value: 45, label: '45 mins', max_rounds: 8 },
    exerciseCount: 4,
    running: false,
    restPeriod: 30,
});
// Test Case 4: High intensity, 2 exercises, with running
printWorkout('High Intensity, Few Exercises', {
    timeBox: timeBox30,
    exerciseCount: 2,
    running: true,
    restPeriod: 45,
});
