import { CoreExercise, ModalityCategory } from '@/types/coreActivation'

// Core activation exercise database
export const CORE_EXERCISES: Record<ModalityCategory, CoreExercise[]> = {
  Rotation: [
    // Conventional exercises
    { name: 'Russian Twists', modality: 'Rotation', type: 'conventional' },
    { name: 'Seated Torso Rotations', modality: 'Rotation', type: 'conventional' },
    { name: 'Standing Cable Rotations', modality: 'Rotation', type: 'conventional' },
    { name: 'Medicine Ball Rotational Throws', modality: 'Rotation', type: 'conventional' },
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
    // Conventional exercises
    { name: 'Pallof Press', modality: 'Anti-Rotation', type: 'conventional' },
    { name: 'Dead Bug', modality: 'Anti-Rotation', type: 'conventional' },
    { name: 'Bird Dog', modality: 'Anti-Rotation', type: 'conventional' },
    { name: 'Single-Arm Farmer Carry', modality: 'Anti-Rotation', type: 'conventional' },
    // Yoga poses
    {
      name: 'Plank Pose',
      modality: 'Anti-Rotation',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Chaturanga_Dandasana',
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
    // Conventional exercises
    { name: 'Side Bends with Dumbbell', modality: 'Lateral Flexion', type: 'conventional' },
    { name: 'Standing Side Crunches', modality: 'Lateral Flexion', type: 'conventional' },
    { name: 'Windmills', modality: 'Lateral Flexion', type: 'conventional' },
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
    // Conventional exercises
    { name: 'Suitcase Carry', modality: 'Anti-Lateral Flexion', type: 'conventional' },
    { name: 'Single-Arm Overhead Hold', modality: 'Anti-Lateral Flexion', type: 'conventional' },
    {
      name: 'Unilateral Farmer Carry',
      modality: 'Anti-Lateral Flexion',
      type: 'conventional',
    },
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
    // Conventional exercises
    { name: 'Back Extensions', modality: 'Extension', type: 'conventional' },
    { name: 'Superman Hold', modality: 'Extension', type: 'conventional' },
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
      yogaLink: 'https://en.wikipedia.org/wiki/Cobra_pose',
    },
    {
      name: 'Bow Pose',
      modality: 'Extension',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Dhanurasana',
    },
  ],

  'Anti-Extension': [
    // Conventional exercises
    { name: 'Hollow Body Hold', modality: 'Anti-Extension', type: 'conventional' },
    { name: 'Ab Wheel Rollout', modality: 'Anti-Extension', type: 'conventional' },
    { name: 'Front Plank', modality: 'Anti-Extension', type: 'conventional' },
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
    {
      name: 'Cat Pose',
      modality: 'Anti-Extension',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Bidalasana',
    },
  ],

  Flexion: [
    // Conventional exercises
    { name: 'Crunches', modality: 'Flexion', type: 'conventional' },
    { name: 'Sit-Ups', modality: 'Flexion', type: 'conventional' },
    { name: 'Leg Raises', modality: 'Flexion', type: 'conventional' },
    { name: 'V-Ups', modality: 'Flexion', type: 'conventional' },
    { name: 'Toes to Bar', modality: 'Flexion', type: 'conventional' },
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
      yogaLink: 'https://en.wikipedia.org/wiki/Paschimottanasana',
    },
  ],

  'Anti-Flexion': [
    // Conventional exercises
    { name: 'Glute Bridges', modality: 'Anti-Flexion', type: 'conventional' },
    { name: 'Hip Thrusts', modality: 'Anti-Flexion', type: 'conventional' },
    { name: 'Romanian Deadlifts', modality: 'Anti-Flexion', type: 'conventional' },
    { name: 'Good Mornings', modality: 'Anti-Flexion', type: 'conventional' },
    { name: 'Reverse Hyperextensions', modality: 'Anti-Flexion', type: 'conventional' },
    { name: 'Back Extensions', modality: 'Anti-Flexion', type: 'conventional' },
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
    },
  ],

  'Thoracic Mobility': [
    // Conventional exercises
    { name: 'Thoracic Rotations', modality: 'Thoracic Mobility', type: 'conventional' },
    { name: 'Cat-Cow Stretch', modality: 'Thoracic Mobility', type: 'conventional' },
    // Yoga poses
    {
      name: 'Thread the Needle',
      modality: 'Thoracic Mobility',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Balasana',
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
    // Conventional exercises
    { name: 'Glute Bridge', modality: 'Bridge Work', type: 'conventional' },
    { name: 'Single-Leg Bridge', modality: 'Bridge Work', type: 'conventional' },
    { name: 'Hip Thrust', modality: 'Bridge Work', type: 'conventional' },
    { name: 'Marching Bridge', modality: 'Bridge Work', type: 'conventional' },
    { name: 'Elevated Bridge', modality: 'Bridge Work', type: 'conventional' },
    // Yoga poses
    {
      name: 'Wheel Pose',
      modality: 'Bridge Work',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Chakrasana',
    },
    {
      name: 'Bridge Pose',
      modality: 'Bridge Work',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Setu_Bandha_Sarvangasana',
    },
    {
      name: 'Camel Pose',
      modality: 'Bridge Work',
      type: 'yoga',
      yogaLink: 'https://en.wikipedia.org/wiki/Ustrasana',
    },
  ],
}

// Get all modality categories
export const MODALITY_CATEGORIES: ModalityCategory[] = Object.keys(
  CORE_EXERCISES
) as ModalityCategory[]
