import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'

type MaxWidth = 'max-w-2xl' | 'max-w-3xl'

interface HyroxModalShellProps {
  isOpen: boolean
  onClose: () => void
  title: string
  maxWidth?: MaxWidth
  children: React.ReactNode
}

export const HyroxModalShell: React.FC<HyroxModalShellProps> = ({
  isOpen,
  onClose,
  title,
  maxWidth = 'max-w-3xl',
  children,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`max-h-[90vh] w-[95vw] ${maxWidth} overflow-y-auto overscroll-contain p-4 sm:p-6`}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-fg">{title}</DialogTitle>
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
  <div className="mt-8 space-y-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
    <Skeleton className="h-5 w-1/3" />
    <Skeleton className="h-4 w-2/3" />
    <Skeleton className="h-4 w-1/2" />
    {srLabel && <span className="sr-only">{srLabel}</span>}
  </div>
)
