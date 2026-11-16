import { CoreExercise, ModalityCategory } from '@/types/coreActivation'

// Core activation exercise database
export const CORE_EXERCISES: Record<ModalityCategory, CoreExercise[]> = {
  Rotation: [
    // Exercises
    { name: 'Russian Twists', modality: 'Rotation', type: 'exercise' },
    { name: 'Seated Torso Rotations', modality: 'Rotation', type: 'exercise' },
    { name: 'Standing Cable Rotations', modality: 'Rotation', type: 'exercise' },
    { name: 'Medicine Ball Rotational Throws', modality: 'Rotation', type: 'exercise' },
    // Yoga poses
    {
      name: 'Revolved Triangle Pose',
      modality: 'Rotation',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Trikonasana',
    },
    {
      name: 'Revolved Side Angle Pose',
      modality: 'Rotation',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Utthita_Parshvakonasana',
    },
    {
      name: 'Seated Spinal Twist',
      modality: 'Rotation',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Matsyendrasana',
    },
  ],

  'Anti-Rotation': [
    // Exercises
    { name: 'Pallof Press', modality: 'Anti-Rotation', type: 'exercise' },
    { name: 'Dead Bug', modality: 'Anti-Rotation', type: 'exercise' },
    { name: 'Bird Dog', modality: 'Anti-Rotation', type: 'exercise' },
    { name: 'Single-Arm Farmer Carry', modality: 'Anti-Rotation', type: 'exercise' },
    // Yoga poses
    {
      name: 'Plank Pose',
      modality: 'Anti-Rotation',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Phalakasana',
    },
    {
      name: 'Side Plank',
      modality: 'Anti-Rotation',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Utthita_Vasisthasana',
    },
    {
      name: 'Warrior III',
      modality: 'Anti-Rotation',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Virabhadrasana',
    },
  ],

  'Lateral Flexion': [
    // Exercises
    { name: 'Side Bends with Dumbbell', modality: 'Lateral Flexion', type: 'exercise' },
    { name: 'Standing Side Crunches', modality: 'Lateral Flexion', type: 'exercise' },
    { name: 'Windmills', modality: 'Lateral Flexion', type: 'exercise' },
    { name: 'Side Plank Dips', modality: 'Lateral Flexion', type: 'exercise' },
    // Yoga poses
    {
      name: 'Gate Pose',
      modality: 'Lateral Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Parighasana',
    },
    {
      name: 'Extended Side Angle Pose',
      modality: 'Lateral Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Utthita_Parshvakonasana',
    },
    {
      name: 'Extended Triangle Pose',
      modality: 'Lateral Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Trikonasana',
    },
    {
      name: 'Half Moon Pose',
      modality: 'Lateral Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Ardha_chandrasana',
    },
  ],

  'Anti-Lateral Flexion': [
    // Exercises
    { name: 'Suitcase Carry', modality: 'Anti-Lateral Flexion', type: 'exercise' },
    { name: 'Single-Arm Overhead Hold', modality: 'Anti-Lateral Flexion', type: 'exercise' },
    { name: 'Unilateral Farmer Carry', modality: 'Anti-Lateral Flexion', type: 'exercise' },
    { name: 'Single-Arm Plank', modality: 'Anti-Lateral Flexion', type: 'exercise' },
    // Yoga poses
    {
      name: 'Mountain Pose',
      modality: 'Anti-Lateral Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Tadasana',
    },
    {
      name: 'Tree Pose',
      modality: 'Anti-Lateral Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Tree_pose',
    },
    {
      name: 'Warrior I',
      modality: 'Anti-Lateral Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Virabhadrasana',
    },
  ],

  Extension: [
    // Exercises
    { name: 'Back Extensions', modality: 'Extension', type: 'exercise' },
    { name: 'Superman Hold', modality: 'Extension', type: 'exercise' },
    { name: 'Prone Cobra', modality: 'Extension', type: 'exercise' },
    { name: 'Swimmers', modality: 'Extension', type: 'exercise' },
    // Yoga poses
    {
      name: 'Cobra Pose',
      modality: 'Extension',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Cobra_pose',
    },
    {
      name: 'Upward Facing Dog',
      modality: 'Extension',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Urdhva_Mukha_Svanasana',
    },
    {
      name: 'Bow Pose',
      modality: 'Extension',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Dhanurasana',
    },
  ],

  'Anti-Extension': [
    // Exercises
    { name: 'Hollow Body Hold', modality: 'Anti-Extension', type: 'exercise' },
    { name: 'Ab Wheel Rollout', modality: 'Anti-Extension', type: 'exercise' },
    { name: 'Front Plank', modality: 'Anti-Extension', type: 'exercise' },
    { name: 'Body Saw', modality: 'Anti-Extension', type: 'exercise' },
    // Yoga poses
    {
      name: 'Boat Pose',
      modality: 'Anti-Extension',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Navasana',
    },
    {
      name: 'Downward Dog',
      modality: 'Anti-Extension',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Downward_Dog_Pose',
    },
  ],

  Flexion: [
    // Exercises
    { name: 'Crunches', modality: 'Flexion', type: 'exercise' },
    { name: 'Sit-Ups', modality: 'Flexion', type: 'exercise' },
    { name: 'Leg Raises', modality: 'Flexion', type: 'exercise' },
    { name: 'V-Ups', modality: 'Flexion', type: 'exercise' },
    { name: 'Toes to Bar', modality: 'Flexion', type: 'exercise' },
    // Yoga poses
    {
      name: 'Standing Forward Bend',
      modality: 'Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Uttanasana',
    },
    {
      name: 'Seated Forward Bend',
      modality: 'Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Paschimottanasana',
    },
    {
      name: 'Head to Knee Pose',
      modality: 'Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Janusirsasana',
    },
    {
      name: 'Cat Pose',
      modality: 'Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Bidalasana',
    },
  ],

  'Anti-Flexion': [
    // Exercises
    { name: 'Glute Bridges', modality: 'Anti-Flexion', type: 'exercise' },
    { name: 'Hip Thrusts', modality: 'Anti-Flexion', type: 'exercise' },
    { name: 'Romanian Deadlifts', modality: 'Anti-Flexion', type: 'exercise' },
    { name: 'Good Mornings', modality: 'Anti-Flexion', type: 'exercise' },
    { name: 'Reverse Hyperextensions', modality: 'Anti-Flexion', type: 'exercise' },
    { name: 'Back Extensions', modality: 'Anti-Flexion', type: 'exercise' },
    // Yoga poses
    {
      name: 'Bridge Pose',
      modality: 'Anti-Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Setu_Bandha_Sarvangasana',
    },
    {
      name: 'Locust Pose',
      modality: 'Anti-Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Salabhasana',
    },
    {
      name: 'Camel Pose',
      modality: 'Anti-Flexion',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Ustrasana',
      scaling:
        'Deep backbend. Easier: keep your hands on your lower back and lean back only as far as is comfortable. Skip it with neck or lower-back pain.',
    },
  ],

  'Thoracic Mobility': [
    // Exercises
    { name: 'Thoracic Rotations', modality: 'Thoracic Mobility', type: 'exercise' },
    { name: 'Cat-Cow Stretch', modality: 'Thoracic Mobility', type: 'exercise' },
    { name: 'Foam Roller Thoracic Extension', modality: 'Thoracic Mobility', type: 'exercise' },
    { name: 'Prone Y-T-W Raises', modality: 'Thoracic Mobility', type: 'exercise' },
    { name: 'Wall Slides', modality: 'Thoracic Mobility', type: 'exercise' },
    // Yoga poses
    {
      name: 'Thread the Needle',
      modality: 'Thoracic Mobility',
      type: 'yoga',
    },
    {
      name: "Child's Pose",
      modality: 'Thoracic Mobility',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Balasana',
    },
    {
      name: 'Supine Spinal Twist',
      modality: 'Thoracic Mobility',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Jathara_Parivartanasana',
    },
  ],

  'Bridge Work': [
    // Exercises
    { name: 'Glute Bridge', modality: 'Bridge Work', type: 'exercise' },
    { name: 'Single-Leg Bridge', modality: 'Bridge Work', type: 'exercise' },
    { name: 'Hip Thrust', modality: 'Bridge Work', type: 'exercise' },
    { name: 'Marching Bridge', modality: 'Bridge Work', type: 'exercise' },
    { name: 'Elevated Bridge', modality: 'Bridge Work', type: 'exercise' },
    // Yoga poses
    {
      name: 'Wheel Pose',
      modality: 'Bridge Work',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Chakrasana',
      scaling:
        'Advanced backbend. Easier: do Bridge Pose instead, shoulders on the floor. Skip it with wrist, shoulder or lower-back pain.',
    },
    {
      name: 'Bridge Pose',
      modality: 'Bridge Work',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Setu_Bandha_Sarvangasana',
    },
  ],
}

// Get all modality categories
export const MODALITY_CATEGORIES: ModalityCategory[] = Object.keys(
  CORE_EXERCISES
) as ModalityCategory[]
