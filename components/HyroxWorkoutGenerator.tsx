"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { HYROX_EXERCISES, TIME_BOXES, generateHyroxWorkout } from '../lib/hyroxWorkoutGenerator';
import { HyroxExercise, WorkoutParams, GeneratedWorkout } from '../types/hyrox';

const HyroxWorkoutGenerator: React.FC = () => {
  const generatedWorkout = generateHyroxWorkout()

  return (
    <div>
      <pre>{JSON.stringify(generatedWorkout, null, 2)}</pre>
    </div>
  );
};

export default HyroxWorkoutGenerator;
