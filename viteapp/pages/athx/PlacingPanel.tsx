export function PlacingPanel() {
  return (
    <div className="rounded-none border border-ink/20 bg-bone p-5 dark:border-bone/20 dark:bg-ink-2/30">
      <h3 className="text-sm font-medium text-fg dark:text-bone">Projected Placings</h3>
      <p className="mt-2 text-sm text-fg-muted">
        Percentile and placing estimates require calibration data from at least one ATHX event. Once
        that data is available, you&apos;ll see projected placing per zone and an estimated overall
        rank-sum.
      </p>
    </div>
  )
}
