'use client'

import { useState, useSyncExternalStore } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  hasLoggedActivity,
  logActivity,
  subscribeHistory,
  type ToolActivity,
} from '@/lib/workoutHistory'
import { cn } from '@/lib/utils'

interface MarkDoneProps {
  activity: ToolActivity
  minutes: number
  className?: string
}

export function MarkDone({ activity, minutes, className }: MarkDoneProps) {
  const done = useSyncExternalStore(
    subscribeHistory,
    () => hasLoggedActivity(activity.key),
    () => false
  )
  const [announced, setAnnounced] = useState<string | null>(null)

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-disabled={done}
        onClick={() => {
          if (logActivity(activity, minutes)) setAnnounced(activity.key)
        }}
        className={cn(
          'min-h-[44px] aria-disabled:cursor-default aria-disabled:border-dashed aria-disabled:hover:bg-transparent aria-disabled:hover:text-ink dark:aria-disabled:hover:bg-transparent dark:aria-disabled:hover:text-bone',
          className
        )}
      >
        {done && <Check aria-hidden="true" />}
        {done ? 'Done' : 'Mark as done'}
      </Button>
      <span aria-live="polite" className="sr-only">
        {done && announced === activity.key
          ? `${activity.title} marked as done and saved to your history`
          : ''}
      </span>
    </>
  )
}
