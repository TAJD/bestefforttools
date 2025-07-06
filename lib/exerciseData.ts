// Exercise library data for SEO content pages

export interface Exercise {
  id: string
  name: string
  slug: string
  category: string
  equipment: string[]
  muscleGroups: string[]
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  description: string
  instructions: string[]
  tips: string[]
  commonMistakes: string[]
  variations: string[]
  benefits: string[]
}

export const EXERCISE_LIBRARY: Exercise[] = [
  {
    id: 'burpees',
    name: 'Burpees',
    slug: 'burpees',
    category: 'Cardio',
    equipment: ['Bodyweight'],
    muscleGroups: ['Full Body', 'Core', 'Shoulders', 'Legs'],
    difficulty: 'Intermediate',
    description:
      'A full-body exercise that combines a squat, plank, push-up, and jump into one movement.',
    instructions: [
      'Start standing with feet shoulder-width apart',
      'Drop into a squat position and place hands on the ground',
      'Jump feet back into a plank position',
      'Perform a push-up (optional)',
      'Jump feet back to squat position',
      'Explosively jump up with arms overhead',
      'Land softly and repeat',
    ],
    tips: [
      'Keep your core engaged throughout the movement',
      'Land softly on your toes when jumping',
      'Maintain a straight line in the plank position',
      'Breathe rhythmically - exhale on the jump',
    ],
    commonMistakes: [
      'Allowing hips to sag in plank position',
      'Landing heavily on heels',
      'Rushing the movement and losing form',
      'Not fully extending in the jump',
    ],
    variations: [
      'Half Burpees (no push-up)',
      'Burpee Box Jumps',
      'Single-Arm Burpees',
      'Burpee Broad Jumps',
      'Devil Press Burpees',
    ],
    benefits: [
      'Improves cardiovascular endurance',
      'Burns calories efficiently',
      'Builds full-body strength',
      'Requires no equipment',
      'Improves coordination and agility',
    ],
  },
  {
    id: 'push-ups',
    name: 'Push-Ups',
    slug: 'push-ups',
    category: 'Strength',
    equipment: ['Bodyweight'],
    muscleGroups: ['Chest', 'Shoulders', 'Triceps', 'Core'],
    difficulty: 'Beginner',
    description:
      'A foundational upper body exercise that builds chest, shoulder, and arm strength.',
    instructions: [
      'Start in a plank position with hands slightly wider than shoulders',
      'Keep body in a straight line from head to heels',
      'Lower chest toward the ground by bending elbows',
      'Push back up to starting position',
      'Keep elbows at roughly 45-degree angle',
    ],
    tips: [
      'Engage your core to maintain straight body line',
      'Keep your neck in neutral position',
      "Control the descent - don't drop down",
      'Push through your whole hand, not just fingertips',
    ],
    commonMistakes: [
      'Allowing hips to sag or pike up',
      'Flaring elbows too wide',
      'Not achieving full range of motion',
      'Holding breath during the movement',
    ],
    variations: [
      'Knee Push-Ups',
      'Incline Push-Ups',
      'Diamond Push-Ups',
      'Wide-Grip Push-Ups',
      'Pike Push-Ups',
      'Single-Arm Push-Ups',
    ],
    benefits: [
      'Builds upper body strength',
      'Improves core stability',
      'Can be done anywhere',
      'Scalable for all fitness levels',
      'Improves functional movement patterns',
    ],
  },
  {
    id: 'squats',
    name: 'Squats',
    slug: 'squats',
    category: 'Strength',
    equipment: ['Bodyweight'],
    muscleGroups: ['Quadriceps', 'Glutes', 'Hamstrings', 'Core'],
    difficulty: 'Beginner',
    description:
      'A fundamental lower body exercise that targets the legs and glutes while improving mobility.',
    instructions: [
      'Stand with feet shoulder-width apart',
      'Keep chest up and core engaged',
      'Lower by pushing hips back and bending knees',
      'Descend until thighs are parallel to ground',
      'Drive through heels to return to standing',
      'Keep knees tracking over toes',
    ],
    tips: [
      'Keep weight evenly distributed across your feet',
      'Maintain natural arch in your lower back',
      'Think about sitting back into a chair',
      'Keep knees aligned with your toes',
    ],
    commonMistakes: [
      'Knees caving inward',
      'Rising up on toes',
      'Leaning too far forward',
      'Not descending low enough',
      'Rounding the back',
    ],
    variations: [
      'Goblet Squats',
      'Jump Squats',
      'Single-Leg Squats',
      'Sumo Squats',
      'Wall Squats',
      'Overhead Squats',
    ],
    benefits: [
      'Builds lower body strength',
      'Improves hip and ankle mobility',
      'Enhances functional movement',
      'Burns calories effectively',
      'Improves athletic performance',
    ],
  },
  {
    id: 'plank',
    name: 'Plank',
    slug: 'plank',
    category: 'Core',
    equipment: ['Bodyweight'],
    muscleGroups: ['Core', 'Shoulders', 'Back'],
    difficulty: 'Beginner',
    description:
      'An isometric core exercise that builds stability and strength throughout the entire core.',
    instructions: [
      'Start in a push-up position',
      'Lower onto forearms with elbows under shoulders',
      'Keep body in straight line from head to heels',
      'Engage core and glutes',
      'Hold position while breathing normally',
      'Maintain neutral spine throughout',
    ],
    tips: [
      'Focus on quality over duration',
      'Squeeze glutes to maintain position',
      "Keep hips level - don't let them sag or pike",
      'Breathe steadily throughout the hold',
    ],
    commonMistakes: [
      'Allowing hips to drop',
      'Hiking hips too high',
      'Holding breath',
      'Placing hands too far apart',
      'Looking up instead of down',
    ],
    variations: [
      'Side Plank',
      'Plank Up-Downs',
      'Plank with Leg Lifts',
      'Mountain Climber Plank',
      'Reverse Plank',
      'Plank Jacks',
    ],
    benefits: [
      'Builds core strength and stability',
      'Improves posture',
      'Reduces back pain risk',
      'Enhances balance and coordination',
      'Transfers to all other exercises',
    ],
  },
  {
    id: 'mountain-climbers',
    name: 'Mountain Climbers',
    slug: 'mountain-climbers',
    category: 'Cardio',
    equipment: ['Bodyweight'],
    muscleGroups: ['Core', 'Shoulders', 'Legs'],
    difficulty: 'Intermediate',
    description:
      'A dynamic cardio exercise that combines core stability with leg movement for conditioning.',
    instructions: [
      'Start in a plank position with hands under shoulders',
      'Keep core tight and body straight',
      'Drive right knee toward chest',
      'Quickly switch legs, bringing left knee forward',
      'Continue alternating legs in running motion',
      'Maintain plank position throughout',
    ],
    tips: [
      'Keep hips level throughout the movement',
      'Land lightly on the balls of your feet',
      'Maintain steady breathing rhythm',
      'Start slowly and build up speed',
    ],
    commonMistakes: [
      'Allowing hips to pike up',
      'Moving too fast and losing form',
      'Not bringing knees close enough to chest',
      'Placing hands too far apart',
    ],
    variations: [
      'Slow Mountain Climbers',
      'Cross-Body Mountain Climbers',
      'Mountain Climber Twists',
      'Single-Leg Mountain Climbers',
      'Feet-Elevated Mountain Climbers',
    ],
    benefits: [
      'Improves cardiovascular fitness',
      'Builds core strength',
      'Enhances coordination',
      'Burns calories quickly',
      'Improves agility and speed',
    ],
  },
]

export const EXERCISE_CATEGORIES = [
  'Cardio',
  'Strength',
  'Core',
  'Upper Body',
  'Lower Body',
  'Full Body',
  'Flexibility',
]

export const EQUIPMENT_TYPES = [
  'Bodyweight',
  'Dumbbells',
  'Barbell',
  'Kettlebell',
  'Resistance Bands',
  'Pull-up Bar',
  'Medicine Ball',
  'Box/Platform',
]

export function getExerciseBySlug(slug: string): Exercise | undefined {
  return EXERCISE_LIBRARY.find((exercise) => exercise.slug === slug)
}

export function getExercisesByCategory(category: string): Exercise[] {
  return EXERCISE_LIBRARY.filter((exercise) => exercise.category === category)
}

export function getExercisesByEquipment(equipment: string): Exercise[] {
  return EXERCISE_LIBRARY.filter((exercise) =>
    exercise.equipment.some((eq) => eq.toLowerCase() === equipment.toLowerCase())
  )
}
