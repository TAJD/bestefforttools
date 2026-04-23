interface PageTitleProps {
  title: string
}

export function PageTitle({ title }: PageTitleProps) {
  return (
    <h1 className="mb-8 rounded-xl border border-ink bg-surface-2 p-4 text-3xl font-bold text-fg shadow-md">
      {title}
    </h1>
  )
}
