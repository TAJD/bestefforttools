import { Link } from '@/components/Link'

export function NotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="font-mono text-sm font-semibold uppercase tracking-widest text-ink/60 dark:text-bone/60">
        404
      </h1>
      <p className="text-2xl font-bold">This page could not be found.</p>
      <p className="text-ink/70 dark:text-bone/70">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-none border border-ink bg-lime px-4 py-2 font-semibold text-ink shadow-brutal dark:border-bone dark:bg-lime-dim dark:text-lime"
      >
        Back to home
      </Link>
    </main>
  )
}
