import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'

type MaxWidth = 'max-w-2xl' | 'max-w-3xl'

interface HyroxModalShellProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description: string
  maxWidth?: MaxWidth
  /** Element to restore focus to when the modal closes (e.g. the CTA button that opened it). */
  triggerRef?: React.RefObject<HTMLElement | null>
  children: React.ReactNode
}

export const HyroxModalShell: React.FC<HyroxModalShellProps> = ({
  isOpen,
  onClose,
  title,
  description,
  maxWidth = 'max-w-3xl',
  triggerRef,
  children,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`max-h-[90vh] sm:w-[95vw] ${maxWidth} h-[90dvh] content-start overflow-y-auto overscroll-contain p-4 sm:top-[5vh] sm:h-auto sm:translate-y-0 sm:p-6 sm:data-[state=closed]:!slide-out-to-top-[2%] sm:data-[state=open]:!slide-in-from-top-[2%]`}
        onCloseAutoFocus={(e) => {
          if (triggerRef?.current) {
            e.preventDefault()
            triggerRef.current.focus()
          }
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-fg">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

interface HyroxLoadingSkeletonProps {
  /** Optional sr-only message announced to assistive tech. */
  srLabel?: string
}

export const HyroxLoadingSkeleton: React.FC<HyroxLoadingSkeletonProps> = ({ srLabel }) => (
  <div className="mt-8 space-y-3 rounded-none bg-bone-2 p-4 dark:bg-ink-2">
    <Skeleton className="h-5 w-1/3" />
    <Skeleton className="h-4 w-2/3" />
    <Skeleton className="h-4 w-1/2" />
    {srLabel && <span className="sr-only">{srLabel}</span>}
  </div>
)
