import React from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { WORKOUT_TEMPLATES } from '@/lib/workoutTemplates'
import { getSEOTags } from '@/lib/seo'
import { PageTitle } from '@/components/ui/page-title'
import { Clock, Users, Zap } from 'lucide-react'

export const metadata = getSEOTags({
  title: 'Free Workout Templates | Ready-to-Use Fitness Routines',
  description:
    'Free workout templates for all fitness levels. Ready-to-use routines including WODs, HYROX training, strength circuits, and cardio workouts.',
  keywords: [
    'workout templates',
    'free workouts',
    'WOD templates',
    'fitness routines',
    'exercise plans',
    'workout plans',
  ],
  canonicalUrlRelative: '/workout-templates',
})

export default function WorkoutTemplatesPage() {
  const categories = [...new Set(WORKOUT_TEMPLATES.map((template) => template.category))]

  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
      <Breadcrumbs items={[{ label: 'Workout Templates', href: '/workout-templates' }]} />
      <PageTitle title="Workout Templates" />

      <div className="mb-8 rounded-xl border border-verdigris bg-powder p-6 text-paynes shadow-md dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
        <p className="mb-4 text-lg">
          Ready-to-use workout templates designed by fitness professionals. Each template includes
          detailed instructions, modifications, and tips for success.
        </p>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Badge key={category} variant="secondary" className="bg-verdigris text-powder">
              {category}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {WORKOUT_TEMPLATES.map((template) => (
          <Link key={template.id} href={`/workout-templates/${template.slug}`}>
            <Card className="h-full cursor-pointer transition-all hover:scale-105 hover:shadow-lg">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="mb-2 text-lg text-paynes dark:text-gray-200">
                      {template.name}
                    </CardTitle>
                    <div className="mb-2 flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {template.duration}
                      </div>
                      <div className="flex items-center gap-1">
                        <Zap className="h-4 w-4" />
                        {template.difficulty}
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-paynes bg-paynes/10 text-paynes">
                    {template.category}
                  </Badge>
                </div>
                <CardDescription className="text-sm">{template.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Equipment:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {template.equipment.map((eq) => (
                        <Badge key={eq} variant="secondary" className="text-xs">
                          {eq}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Perfect for:
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                      <Users className="h-3 w-3" />
                      {template.targetAudience[0]}
                      {template.targetAudience.length > 1 &&
                        ` +${template.targetAudience.length - 1} more`}
                    </div>
                  </div>

                  <div className="border-t pt-2">
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                      {template.exercises.length} exercises • View full details →
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-12 rounded-xl bg-celeste p-6 text-center dark:bg-gray-800">
        <h2 className="mb-4 text-2xl font-bold text-paynes dark:text-gray-200">
          Want a Custom Workout?
        </h2>
        <p className="mb-6 text-gray-700 dark:text-gray-300">
          Use our workout generator to create personalized routines based on your specific goals,
          time, and equipment.
        </p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/workout-generator">
            <button className="rounded-lg bg-paynes px-6 py-3 text-powder transition-colors hover:bg-paynes/90">
              Generate Custom Workout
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
