import React from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EXERCISE_LIBRARY, EXERCISE_CATEGORIES } from '@/lib/exerciseData'
import { getSEOTags } from '@/lib/seo'
import { PageTitle } from '@/components/ui/page-title'

export const metadata = getSEOTags({
  title: 'Exercise Library | Free Exercise Guides & Instructions',
  description:
    'Complete exercise library with detailed instructions, form tips, and variations. Free guides for bodyweight exercises, strength training, and cardio workouts.',
  keywords: [
    'exercise library',
    'exercise guides',
    'workout instructions',
    'fitness exercises',
    'exercise form',
    'free exercise database',
  ],
  canonicalUrlRelative: '/exercises',
})

export default function ExercisesPage() {
  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
      <PageTitle title="Exercise Library" />

      <div className="mb-8 rounded-xl border border-verdigris bg-powder p-6 text-paynes shadow-md dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
        <p className="mb-4 text-lg">
          Master your form with our comprehensive exercise library. Each exercise includes detailed
          instructions, common mistakes to avoid, and variations for all fitness levels.
        </p>
        <div className="flex flex-wrap gap-2">
          {EXERCISE_CATEGORIES.map((category) => (
            <Badge key={category} variant="secondary" className="bg-verdigris text-powder">
              {category}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {EXERCISE_LIBRARY.map((exercise) => (
          <Link key={exercise.id} href={`/exercises/${exercise.slug}`}>
            <Card className="h-full cursor-pointer transition-all hover:scale-105 hover:shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-paynes dark:text-gray-200">
                    {exercise.name}
                  </CardTitle>
                  <Badge
                    variant="outline"
                    className={`${
                      exercise.difficulty === 'Beginner'
                        ? 'bg-green-100 text-green-800'
                        : exercise.difficulty === 'Intermediate'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {exercise.difficulty}
                  </Badge>
                </div>
                <CardDescription className="text-sm text-gray-600 dark:text-gray-400">
                  {exercise.category} • {exercise.equipment.join(', ')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="mb-3 text-sm text-gray-700 dark:text-gray-300">
                  {exercise.description}
                </p>
                <div className="flex flex-wrap gap-1">
                  {exercise.muscleGroups.slice(0, 3).map((muscle) => (
                    <Badge key={muscle} variant="secondary" className="text-xs">
                      {muscle}
                    </Badge>
                  ))}
                  {exercise.muscleGroups.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{exercise.muscleGroups.length - 3}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-12 rounded-xl bg-celeste p-6 text-center dark:bg-gray-800">
        <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-gray-200">
          Ready to Create a Workout?
        </h2>
        <p className="mb-6 text-gray-700 dark:text-gray-300">
          Use these exercises in our free workout generator to create custom routines tailored to
          your goals.
        </p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/workout-generator">
            <button className="rounded-lg bg-paynes px-6 py-3 text-powder transition-colors hover:bg-paynes/90">
              Create Workout
            </button>
          </Link>
          <Link href="/hyrox-workout-generator">
            <button className="rounded-lg bg-verdigris px-6 py-3 text-powder transition-colors hover:bg-verdigris/90">
              HYROX Training
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}
