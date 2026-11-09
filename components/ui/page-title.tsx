interface PageTitleProps {
  title: string
  eyebrow?: string
  description?: string
}

export function PageTitle({ title, eyebrow, description }: PageTitleProps) {
  return (
    <div className="mb-8 border-b-2 border-ink pb-6 dark:border-bone">
      {eyebrow && (
        <div className="mb-3 inline-block bg-lime px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
          {eyebrow}
        </div>
      )}
      <h1 className="heading-section mb-0 font-display tracking-wide text-fg">{title}</h1>
      {description && (
        <p className="mt-3 max-w-prose text-base leading-relaxed text-fg-muted">{description}</p>
      )}
    </div>
  )
}
