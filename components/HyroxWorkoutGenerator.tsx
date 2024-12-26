"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { generateHyroxWorkout, HYROX_EXERCISES, TIME_BOXES } from '../lib/hyroxWorkoutGenerator';
import { HyroxExercise, WorkoutParams, GeneratedWorkout } from '../types/hyrox';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ChevronDown, ChevronUp } from 'lucide-react';

const HyroxWorkoutGenerator: React.FC = () => {
  const [selectedExercise, setSelectedExercise] = useState<HyroxExercise | null>(null);
  const [includeRunning, setIncludeRunning] = useState(true); // Default to true
  const [timePeriod, setTimePeriod] = useState(15);
  const [isDevelopment, setIsDevelopment] = useState(true);
  const [workoutType, setWorkoutType] = useState<'couplet' | 'triplet'>('couplet'); // Default to couplet
  const [workout, setWorkout] = useState<GeneratedWorkout | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateWorkout = useCallback(async () => {
    if (!selectedExercise) return;

    setIsLoading(true);
    setError(null);

    const params: WorkoutParams = {
      focusExercise: selectedExercise,
      includeRunning,
      timePeriod,
      isDevelopment
    };

    try {
      const generated = generateHyroxWorkout(params, workoutType === 'triplet');
      setWorkout(generated);
    } catch (err) {
      setError('Failed to generate workout. Please try again.');
      console.error('Error generating workout:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedExercise, includeRunning, timePeriod, isDevelopment, workoutType]);

  useEffect(() => {
    generateWorkout();
  }, [generateWorkout]);

  return (
    <div className="rounded-xl bg-white p-4 shadow-lg dark:bg-gray-800">
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="focus-exercise">Focus Exercise</Label>
          <Select value={selectedExercise?.id.toString() || ""} onValueChange={(value) => {
            const exercise = HYROX_EXERCISES.find(ex => ex.id.toString() === value);
            setSelectedExercise(exercise || null);
          }}>
            <SelectTrigger id="focus-exercise" className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
              <SelectValue placeholder="Select Focus Exercise" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border border-verdigris bg-powder">
              {HYROX_EXERCISES.map(exercise => (
                <SelectItem key={exercise.id} value={exercise.id.toString()} className="text-paynes">
                  {exercise.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="time-period">Time Limit</Label>
          <Select value={timePeriod.toString()} onValueChange={(value) => setTimePeriod(Number(value))}>
            <SelectTrigger id="time-period" className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
              <SelectValue placeholder="Select Time Period" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border border-verdigris bg-powder">
              {TIME_BOXES.map(timeBox => (
                <SelectItem key={timeBox.value} value={timeBox.value.toString()} className="text-paynes">
                  {timeBox.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="include-running">Include Running</Label>
          <Switch
            id="include-running"
            checked={includeRunning}
            onCheckedChange={setIncludeRunning}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="development-focus">Development Focus</Label>
          <Switch
            id="development-focus"
            checked={isDevelopment}
            onCheckedChange={setIsDevelopment}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="workout-type">Workout Type</Label>
          <Select
            value={workoutType}
            onValueChange={(value) => setWorkoutType(value as 'couplet' | 'triplet')}
          >
            <SelectTrigger id="workout-type" className="w-full bg-background">
              <SelectValue placeholder="Select Workout Type" />
            </SelectTrigger>
            <SelectContent className="bg-background">
              <SelectItem value="couplet">Couplet</SelectItem>
              <SelectItem value="triplet">Triplet</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-600 dark:bg-red-900/50 dark:text-red-400">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
          <div className="text-lg font-bold dark:text-white">Generating workout...</div>
        </div>
      ) : (
        workout && (
          <div className="space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
            <div className="text-lg font-bold dark:text-white">
              {workout.rounds} Rounds For Time:
            </div>
            <ul className="space-y-2">
              {workout.exercises.map((ex, i) => (
                <li key={i} className="flex items-center gap-3 dark:text-gray-200">
                  <span>
                    {ex.actualUnits} {ex.exercise.unit === 'distance' ? 'm' : 'reps'} {ex.exercise.name}
                  </span>
                </li>
              ))}
            </ul>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Estimated time: {workout.totalTime.toFixed(2)} minutes
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default HyroxWorkoutGenerator;
