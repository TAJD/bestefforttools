'use client'

import React, { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

interface FormErrorAlertProps {
  error: string | null
  className?: string
}

// Focused on mount so screen readers announce it and keyboard focus lands
// where the error is, instead of staying on the (often now-disabled) submit button.
export const FormErrorAlert: React.FC<FormErrorAlertProps> = ({ error, className }) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (error) ref.current?.focus()
  }, [error])

  if (!error) return null

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className={cn(
        'rounded-none bg-danger/10 p-4 text-sm text-danger-text focus:outline-none dark:bg-danger/50 dark:text-danger',
        className
      )}
    >
      {error}
    </div>
  )
}
