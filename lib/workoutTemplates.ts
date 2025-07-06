// Workout template data for SEO content

export interface WorkoutTemplate {
  id: string
  name: string
  slug: string
  description: string
  duration: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  category: 'WOD' | 'Warm-up' | 'Finisher' | 'Strength' | 'Cardio' | 'HYROX'
  equipment: string[]
  exercises: Array<{
    name: string
    reps?: number
    duration?: string
    sets?: number
    rest?: string
  }>
  instructions: string[]
  tips: string[]
  benefits: string[]
  targetAudience: string[]
}

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'quick-morning-energizer',
    name: 'Quick Morning Energizer',
    slug: 'quick-morning-energizer',
    description: 'A 10-minute bodyweight routine to kickstart your day with energy and focus.',
    duration: '10 minutes',
    difficulty: 'Beginner',
    category: 'Warm-up',
    equipment: ['Bodyweight'],
    exercises: [
      { name: 'Jumping Jacks', duration: '45 seconds', rest: '15 seconds' },
      { name: 'Bodyweight Squats', reps: 15, rest: '30 seconds' },
      { name: 'Push-ups', reps: 10, rest: '30 seconds' },
      { name: 'Mountain Climbers', duration: '30 seconds', rest: '30 seconds' },
      { name: 'Plank', duration: '30 seconds', rest: '30 seconds' },
      { name: 'High Knees', duration: '30 seconds', rest: '30 seconds' },
    ],
    instructions: [
      'Perform each exercise for the specified time or reps',
      'Rest as indicated between exercises',
      'Complete 2-3 rounds depending on time available',
      'Focus on form over speed',
      'Listen to your body and modify as needed',
    ],
    tips: [
      'Keep movements controlled and deliberate',
      'Warm up gently - this should energize, not exhaust',
      'Perfect for doing right after waking up',
      'Can be done in pajamas or workout clothes',
    ],
    benefits: [
      'Increases circulation and wakes up muscles',
      'Boosts energy and mental alertness',
      'Requires minimal time and space',
      'Sets a positive tone for the day',
      'Improves morning mobility',
    ],
    targetAudience: [
      'Busy professionals',
      'Anyone looking to start their day actively',
      'Beginners to exercise',
      'People with limited morning time',
    ],
  },
  {
    id: 'hyrox-beginner-intro',
    name: 'HYROX Beginner Introduction',
    slug: 'hyrox-beginner-intro',
    description: 'A beginner-friendly introduction to HYROX movements and training style.',
    duration: '25 minutes',
    difficulty: 'Beginner',
    category: 'HYROX',
    equipment: ['Bodyweight', 'Dumbbells'],
    exercises: [
      { name: 'SkiErg (or Arm Circles)', duration: '2 minutes', rest: '1 minute' },
      { name: 'Bodyweight Squats', reps: 20, rest: '1 minute' },
      { name: 'Push-ups', reps: 10, rest: '1 minute' },
      { name: 'Dumbbell Farmers Carry', duration: '30 seconds', rest: '1 minute' },
      { name: 'Burpee Broad Jumps', reps: 5, rest: '1 minute' },
      { name: 'Wall Balls (or Goblet Squats)', reps: 15, rest: '2 minutes' },
    ],
    instructions: [
      'Complete 3 rounds of all exercises',
      'Rest 2-3 minutes between complete rounds',
      'Focus on learning movement patterns',
      'Scale exercises as needed for your fitness level',
      'Take extra rest if needed',
    ],
    tips: [
      'Focus on form over speed initially',
      'HYROX is about pacing, not sprinting',
      'Practice transitions between exercises',
      'Start with lighter weights or bodyweight versions',
    ],
    benefits: [
      'Introduction to HYROX competition movements',
      'Builds functional fitness',
      'Improves work capacity',
      'Develops mental toughness',
      'Great foundation for HYROX training',
    ],
    targetAudience: [
      'HYROX beginners',
      'Functional fitness enthusiasts',
      'People interested in competition fitness',
      'Athletes looking for variety',
    ],
  },
  {
    id: 'tabata-cardio-blast',
    name: 'Tabata Cardio Blast',
    slug: 'tabata-cardio-blast',
    description: 'High-intensity 4-minute Tabata protocol for maximum cardiovascular benefit.',
    duration: '4 minutes',
    difficulty: 'Intermediate',
    category: 'Cardio',
    equipment: ['Bodyweight'],
    exercises: [
      { name: 'Burpees', duration: '20 seconds', rest: '10 seconds' },
      { name: 'Mountain Climbers', duration: '20 seconds', rest: '10 seconds' },
      { name: 'Jump Squats', duration: '20 seconds', rest: '10 seconds' },
      { name: 'High Knees', duration: '20 seconds', rest: '10 seconds' },
    ],
    instructions: [
      'Perform each exercise at maximum intensity for 20 seconds',
      'Rest for 10 seconds between exercises',
      'Complete 2 full rounds (8 total intervals)',
      'Give 100% effort during work periods',
      'Use rest periods to prepare for next exercise',
    ],
    tips: [
      'Warm up thoroughly before starting',
      'Push yourself to maximum effort during work periods',
      "Don't pace yourself - go all out",
      'Cool down properly afterward',
      'Perfect as a workout finisher',
    ],
    benefits: [
      'Maximizes calorie burn in minimal time',
      'Improves anaerobic capacity',
      'Boosts metabolism for hours after',
      'Requires no equipment',
      'Scientifically proven effective',
    ],
    targetAudience: [
      'Time-pressed individuals',
      'Advanced beginners to intermediate',
      'People wanting maximum results in minimal time',
      'Athletes looking for conditioning',
    ],
  },
  {
    id: 'upper-body-strength-circuit',
    name: 'Upper Body Strength Circuit',
    slug: 'upper-body-strength-circuit',
    description: 'Comprehensive upper body strength workout targeting all major muscle groups.',
    duration: '30 minutes',
    difficulty: 'Intermediate',
    category: 'Strength',
    equipment: ['Dumbbells', 'Pull-up Bar'],
    exercises: [
      { name: 'Push-ups', reps: 12, sets: 3, rest: '60 seconds' },
      { name: 'Dumbbell Rows', reps: 10, sets: 3, rest: '60 seconds' },
      { name: 'Overhead Press', reps: 8, sets: 3, rest: '60 seconds' },
      { name: 'Pull-ups (or Assisted)', reps: 8, sets: 3, rest: '60 seconds' },
      { name: 'Dips (or Tricep Push-ups)', reps: 10, sets: 3, rest: '60 seconds' },
      { name: 'Bicep Curls', reps: 12, sets: 2, rest: '45 seconds' },
    ],
    instructions: [
      'Complete all sets of one exercise before moving to the next',
      'Rest as indicated between sets',
      'Choose weights that challenge you in the final 2-3 reps',
      'Maintain proper form throughout',
      'Adjust weight as needed between sets',
    ],
    tips: [
      'Focus on controlled movements',
      'Breathe out during the exertion phase',
      'Progressive overload - increase weight/reps weekly',
      'Ensure full range of motion',
      "Don't rush between exercises",
    ],
    benefits: [
      'Builds upper body strength and muscle',
      'Improves functional movement patterns',
      'Enhances posture and stability',
      'Boosts metabolism',
      'Transfers to daily activities',
    ],
    targetAudience: [
      'Intermediate trainees',
      'People wanting to build upper body strength',
      'Those with access to basic equipment',
      'Individuals with 30+ minutes to train',
    ],
  },
  {
    id: '21-15-9-crossfit-wod',
    name: '21-15-9 CrossFit WOD',
    slug: '21-15-9-crossfit-wod',
    description: 'Classic CrossFit workout using the popular 21-15-9 rep scheme for time.',
    duration: '12-18 minutes',
    difficulty: 'Advanced',
    category: 'WOD',
    equipment: ['Barbell', 'Pull-up Bar'],
    exercises: [
      { name: 'Thrusters (95/65 lbs)', reps: 21, rest: 'None' },
      { name: 'Pull-ups', reps: 21, rest: 'None' },
      { name: 'Thrusters', reps: 15, rest: 'None' },
      { name: 'Pull-ups', reps: 15, rest: 'None' },
      { name: 'Thrusters', reps: 9, rest: 'None' },
      { name: 'Pull-ups', reps: 9, rest: 'None' },
    ],
    instructions: [
      'Complete for time (as fast as possible)',
      'Perform 21 thrusters, then 21 pull-ups',
      'Then 15 thrusters, then 15 pull-ups',
      'Finish with 9 thrusters, then 9 pull-ups',
      'Time stops when final pull-up is completed',
      'Rest only as needed to maintain form',
    ],
    tips: [
      'Break up larger sets into manageable chunks',
      'Focus on breathing rhythm',
      'Choose a weight you can do 10+ unbroken when fresh',
      'Pace yourself - this is longer than it looks',
      'Scale movements as needed',
    ],
    benefits: [
      'Improves work capacity and endurance',
      'Builds mental toughness',
      'Develops power and coordination',
      'Classic CrossFit benchmark workout',
      'Excellent for competitive athletes',
    ],
    targetAudience: [
      'CrossFit athletes',
      'Advanced fitness enthusiasts',
      'Competitive athletes',
      'People comfortable with barbell movements',
    ],
  },
]

export function getWorkoutTemplateBySlug(slug: string): WorkoutTemplate | undefined {
  return WORKOUT_TEMPLATES.find((template) => template.slug === slug)
}

export function getWorkoutTemplatesByCategory(category: string): WorkoutTemplate[] {
  return WORKOUT_TEMPLATES.filter((template) => template.category === category)
}

export function getWorkoutTemplatesByDifficulty(difficulty: string): WorkoutTemplate[] {
  return WORKOUT_TEMPLATES.filter((template) => template.difficulty === difficulty)
}
