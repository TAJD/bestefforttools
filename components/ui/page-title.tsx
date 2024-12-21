interface PageTitleProps {
  title: string
}

export function PageTitle({ title }: PageTitleProps) {
  return (
    <h1 className="mb-8 rounded-xl border border-verdigris bg-celeste p-4 text-3xl font-bold text-paynes shadow-md">
      {title}
    </h1>
  )
}
