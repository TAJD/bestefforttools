interface PageTitleProps {
  title: string
  eyebrow?: string
}

export function PageTitle({ title, eyebrow }: PageTitleProps) {
  return (
    <div className="mb-8 border-2 border-ink bg-surface-2 p-6 dark:border-bone dark:bg-ink-2">
      {eyebrow && (
        <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
          / {eyebrow}
        </div>
      )}
      <h1 className="heading-section font-display tracking-wide text-fg">{title}</h1>
    </div>
  )
}
