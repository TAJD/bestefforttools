import { PageTitle } from '@/components/ui/page-title'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { Link } from '@/components/Link'

export function Feedback() {
  return (
    <main>
      <nav>
        <Link href="/">Home</Link>
      </nav>
      <PageTitle title="Feedback" />
      <section>
        <p>
          Have an idea, found a bug, or want to share what you think? We&apos;d love to hear from
          you.
        </p>
        <a href="mailto:feedback@ironvolume.com">Email feedback</a>
        <div>
          <p>Or leave a quick note here instead:</p>
          <FeedbackWidget mode="comment-only" sourceUrl="https://www.ironvolume.com/feedback" />
        </div>
      </section>
    </main>
  )
}
