import { Breadcrumbs } from '@/components/Breadcrumbs'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { PageTitle } from '@/components/ui/page-title'
import config from '@/config'
import { getSEOTags } from '@/lib/seo'

export const metadata = getSEOTags({
  title: 'Feedback',
  description: 'Provide feedback on Iron Volume.',
  openGraph: {
    url: config.appUrl,
  },
  canonicalUrlRelative: '/feedback',
  robots: { index: false, follow: true },
})

export default function Page() {
  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
      <Breadcrumbs items={[{ label: 'Feedback', href: '/feedback' }]} />
      <PageTitle title="Feedback" />
      <section className="rounded-none border border-ink bg-bone p-6 shadow-brutal dark:border-bone dark:bg-ink-2">
        <p className="mb-6 text-lg text-fg">
          Have an idea, found a bug, or want to share what you think? We&apos;d love to hear from
          you.
        </p>
        <a
          href="mailto:feedback@ironvolume.com"
          className="inline-block rounded-none bg-ink px-6 py-3 text-bone no-underline transition-colors hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Email feedback
        </a>
        <div className="mt-6 border-t border-ink pt-6 dark:border-bone">
          <p className="mb-3 text-sm text-fg-muted">Or leave a quick note here instead:</p>
          <FeedbackWidget mode="comment-only" sourceUrl="https://www.ironvolume.com/feedback" />
        </div>
      </section>
    </div>
  )
}
