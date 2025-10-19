import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EXERCISE_LIBRARY, getExerciseBySlug } from '@/lib/exerciseData'
import { dynamicSeoConfigs } from '@/lib/seoConfigs'
import { exerciseStructuredData, breadcrumbStructuredData } from '@/lib/structuredData'
import { ArrowLeft, CheckCircle, XCircle, Lightbulb, Star } from 'lucide-react'

// Generate static params for all exercises
export async function generateStaticParams() {
  return EXERCISE_LIBRARY.map((exercise) => ({
    slug: exercise.slug,
  }))
}

// Generate metadata for each exercise
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const exercise = getExerciseBySlug(slug)

  if (!exercise) {
    return {
      title: 'Exercise Not Found',
      description: 'The requested exercise could not be found.',
    }
  }

  return dynamicSeoConfigs.exercise(exercise.name, exercise.category)
}

export default async function ExercisePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const exercise = getExerciseBySlug(slug)

  if (!exercise) {
    notFound()
  }

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Exercises', url: '/exercises' },
    { name: exercise.name, url: `/exercises/${exercise.slug}` },
  ]

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(exerciseStructuredData(exercise)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbStructuredData(breadcrumbs)),
        }}
      />

      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <Link href="/" className="hover:text-paynes">
            Home
          </Link>
          <span>/</span>
          <Link href="/exercises" className="hover:text-paynes">
            Exercises
          </Link>
          <span>/</span>
          <span className="font-medium text-paynes">{exercise.name}</span>
        </nav>

        {/* Back Button */}
        <Link
          href="/exercises"
          className="inline-flex items-center text-paynes hover:text-paynes/80"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Exercise Library
        </Link>

        {/* Exercise Header */}
        <div className="rounded-xl bg-gradient-to-r from-celeste to-powder p-6 shadow-lg">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold text-paynes">{exercise.name}</h1>
              <p className="mb-4 text-lg text-gray-700">{exercise.description}</p>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-paynes text-powder">{exercise.category}</Badge>
                <Badge
                  variant="outline"
                  className={`${
                    exercise.difficulty === 'Beginner'
                      ? 'border-green-500 text-green-700'
                      : exercise.difficulty === 'Intermediate'
                        ? 'border-yellow-500 text-yellow-700'
                        : 'border-red-500 text-red-700'
                  }`}
                >
                  {exercise.difficulty}
                </Badge>
                {exercise.equipment.map((eq) => (
                  <Badge key={eq} variant="secondary">
                    {eq}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Muscle Groups */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-paynes" />
              Muscles Worked
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {exercise.muscleGroups.map((muscle) => (
                <Badge
                  key={muscle}
                  variant="outline"
                  className="border-verdigris bg-verdigris/10 text-verdigris"
                >
                  {muscle}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Perform {exercise.name}</CardTitle>
            <CardDescription>
              Follow these step-by-step instructions for proper form
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {exercise.instructions.map((instruction, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-paynes text-sm font-semibold text-powder">
                    {index + 1}
                  </span>
                  <span className="text-gray-700 dark:text-gray-300">{instruction}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                Pro Tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {exercise.tips.map((tip, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Common Mistakes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-500" />
                Common Mistakes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {exercise.commonMistakes.map((mistake, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{mistake}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Variations */}
        <Card>
          <CardHeader>
            <CardTitle>Variations & Progressions</CardTitle>
            <CardDescription>
              Try these variations to challenge yourself or modify the difficulty
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {exercise.variations.map((variation, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                >
                  <h4 className="font-medium text-paynes">{variation}</h4>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Benefits */}
        <Card>
          <CardHeader>
            <CardTitle>Benefits of {exercise.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {exercise.benefits.map((benefit, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{benefit}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="rounded-xl bg-gradient-to-r from-paynes to-verdigris p-6 text-center text-powder">
          <h2 className="mb-4 text-2xl font-bold">Include {exercise.name} in Your Workout</h2>
          <p className="mb-6 text-powder/90">
            Use our free workout generator to create custom routines featuring this exercise.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/workout-generator">
              <button className="rounded-lg bg-powder px-6 py-3 text-paynes transition-colors hover:bg-powder/90">
                Generate Workout
              </button>
            </Link>
            <Link href="/exercises">
              <button className="rounded-lg border border-powder px-6 py-3 text-powder transition-colors hover:bg-powder/10">
                Browse More Exercises
              </button>
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
