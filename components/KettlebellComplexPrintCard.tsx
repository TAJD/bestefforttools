import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { BellCount, GeneratedComplex } from '@/types/kettlebellComplex'

interface KettlebellComplexPrintCardProps {
  complex: GeneratedComplex
  bells: BellCount
  shareQuery: string | null
}

/**
 * Print-only one-pager, portalled to <body> so the print stylesheet in
 * globals.css can drop every other top-level node. Hard-coded black on white
 * rather than theme tokens, so dark mode prints the same as light.
 */
export function KettlebellComplexPrintCard({
  complex,
  bells,
  shareQuery,
}: KettlebellComplexPrintCardProps) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setMounted(true)
  }, [])
  if (!mounted) return null

  return createPortal(
    <article className="print-card" data-testid="complex-print-card" aria-hidden="true">
      <p className="print-card__eyebrow">
        Kettlebell complex · {bells === 'double' ? 'Two bells' : 'One bell'} ·{' '}
        {complex.steps.length} movements
      </p>
      <h1 className="print-card__title">{complex.name}</h1>
      <p className="print-card__rule">Bell never touches down. Load for the weakest link.</p>
      <ol className="print-card__steps">
        {complex.steps.map((step, index) => (
          <li key={step.movement.id}>
            {step.descendTo && <p className="print-card__lower">↓ Lower to {step.descendTo}</p>}
            <div className="print-card__step">
              <span className="print-card__index">{index + 1}</span>
              <span className="print-card__amount">
                {step.unit === 'seconds' ? `${step.amount}s` : `${step.amount}×`}
              </span>
              <span className="print-card__movement">{step.displayName}</span>
            </div>
          </li>
        ))}
      </ol>
      {bells === 'single' && (
        <p className="print-card__note">Complete the chain, then repeat on the other side.</p>
      )}
      <footer className="print-card__footer">
        <span>ironvolume.com/kettlebell-complex-generator</span>
        {shareQuery && (
          <span className="print-card__link">
            {`${window.location.origin}/kettlebell-complex-generator?${shareQuery}`}
          </span>
        )}
      </footer>
    </article>,
    document.body
  )
}
