'use client'

import { useCallback } from 'react'
import Link from '@/components/Link'
import { ArrowRight } from 'lucide-react'

import { buildHyroxWodShareSpec } from '@/lib/hyroxWodSharePayload'
import { encodeWodSetup, type HyroxWodSetup } from '@/lib/hyroxWodSetupLink'
import { useWorkoutShare } from '@/lib/useWorkoutShare'
import { WorkoutShareMenu } from '@/components/WorkoutShareMenu'
import type { HyroxWodWorkout } from '@/types/hyrox'

interface DatedWodShareProps {
  workout: HyroxWodWorkout
  setup: HyroxWodSetup
  seed: string
}

/** Share menu + "open in generator" link for a fixed, already-generated dated WOD. */
export function DatedWodShare({ workout, setup, seed }: DatedWodShareProps) {
  const buildShareSpec = useCallback(
    () =>
      buildHyroxWodShareSpec({
        workout,
        format: setup.format,
        exerciseIds: setup.exerciseIds,
        durationMinutes: setup.durationMinutes!,
        intervalSeconds: setup.intervalSeconds!,
        workSeconds: setup.workSeconds!,
        restSeconds: setup.restSeconds!,
        totalRounds: setup.totalRounds!,
        seed,
      }),
    [workout, setup, seed]
  )
  const share = useWorkoutShare(buildShareSpec)

  return (
    <div className="flex flex-wrap items-center gap-3">
      <WorkoutShareMenu controller={share} variant="solid" />
      <Link
        href={`/hyrox-workout-generator?${encodeWodSetup(setup)}`}
        className="inline-flex min-h-[44px] items-center gap-2 text-sm text-fg underline hover:no-underline"
      >
        Open in generator
        <ArrowRight className="h-3 w-3" aria-hidden="true" />
      </Link>
    </div>
  )
}
