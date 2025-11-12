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
      yogaLink: 'https://www.yogajournal.com/poses/revolved-triangle-pose/',
    },
    {
      name: 'Revolved Side Angle Pose',
      modality: 'Rotation',
      type: 'yoga',
      yogaLink: 'https://www.yogajournal.com/poses/revolved-side-angle-pose/',
    },
    {
      name: 'Seated Spinal Twist',
      modality: 'Rotation',
      type: 'yoga',
      yogaLink: 'https://www.yogajournal.com/poses/half-lord-of-the-fishes-pose/',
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
      yogaLink: 'https://www.yogajournal.com/poses/plank-pose/',
    },
    {
      name: 'Side Plank',
      modality: 'Anti-Rotation',
      type: 'yoga',
      yogaLink: 'https://www.yogajournal.com/poses/side-plank-pose/',
    },
    {
      name: 'Warrior III',
      modality: 'Anti-Rotation',
      type: 'yoga',
      yogaLink: 'https://www.yogajournal.com/poses/warrior-iii-pose/',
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
      yogaLink: 'https://www.yogajournal.com/poses/gate-pose/',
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
      yogaLink: 'https://www.yogajournal.com/poses/mountain-pose/',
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
      yogaLink: 'https://www.yogajournal.com/poses/cobra-pose/',
    },
    {
      name: 'Upward Facing Dog',
      modality: 'Extension',
      type: 'yoga',
      yogaLink: 'https://www.yogajournal.com/poses/upward-facing-dog-pose/',
    },
    {
      name: 'Bow Pose',
      modality: 'Extension',
      type: 'yoga',
      yogaLink: 'https://www.yogajournal.com/poses/bow-pose/',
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
      yogaLink: 'https://www.yogajournal.com/poses/boat-pose/',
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
      yogaLink: 'https://www.yogajournal.com/poses/standing-forward-bend/',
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
      yogaLink: 'https://www.yogajournal.com/poses/bridge-pose/',
    },
    {
      name: 'Locust Pose',
      modality: 'Anti-Flexion',
      type: 'yoga',
      yogaLink: 'https://www.yogajournal.com/poses/locust-pose/',
    },
    {
      name: 'Camel Pose',
      modality: 'Anti-Flexion',
      type: 'yoga',
      yogaLink: 'https://www.yogajournal.com/poses/camel-pose/',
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
      yogaLink: 'https://www.yogajournal.com/poses/thread-the-needle-pose/',
    },
    {
      name: "Child's Pose",
      modality: 'Thoracic Mobility',
      type: 'yoga',
      yogaLink: 'https://www.yogajournal.com/poses/childs-pose/',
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
      yogaLink: 'https://www.yogajournal.com/poses/wheel-pose/',
    },
  ],
}

// Get all modality categories
export const MODALITY_CATEGORIES: ModalityCategory[] = Object.keys(
  CORE_EXERCISES
) as ModalityCategory[]
