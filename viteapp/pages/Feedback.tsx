import { PageTitle } from '@/components/ui/page-title'
import { isFeedbackEnabled } from '@/lib/feedbackClient'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FeedbackForm } from '../components/FeedbackForm'

export function Feedback() {
  const formEnabled = isFeedbackEnabled()
  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
      <Breadcrumbs items={[{ label: 'Feedback', href: '/feedback' }]} />
      <PageTitle title="Feedback" />
      <section className="space-y-6 rounded-none border border-ink bg-bone p-6 shadow-brutal dark:border-bone dark:bg-ink-2">
        <p className="text-lg text-fg">
          Have an idea, found a bug, or want to share what you think? We&apos;d love to hear from
          you.
        </p>
        <FeedbackForm />
        <div className={formEnabled ? 'border-t border-ink pt-6 dark:border-bone' : undefined}>
          {formEnabled && <p className="mb-3 text-sm text-fg-muted">Prefer your email app?</p>}
          <a
            href="mailto:feedback@ironvolume.com"
            className="inline-block rounded-none bg-ink px-6 py-3 text-bone no-underline transition-colors hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink dark:focus-visible:outline-lime"
          >
            Email feedback
          </a>
        </div>
      </section>
    </div>
  )
}
