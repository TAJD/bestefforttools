import { PageTitle } from '@/components/ui/page-title'
import { Link } from '@/components/Link'
import MissingPromptSlot from '@/components/MissingPromptSlot'
import { APP_UPDATES } from '@/content/updates'
import { breadcrumbStructuredData } from '@/lib/structuredData'
import config from '@/config'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ToolPage } from '../components/ToolPage'

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: "What's new", url: `${config.appUrl}/updates` },
])

export function Updates() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      <ToolPage>
        <Breadcrumbs items={[{ label: "What's new", href: '/updates' }]} />
        <PageTitle
          eyebrow="Updates"
          title="What's new"
          description="Every change to Iron Volume worth knowing about, newest first."
        />

        <ol className="space-y-6" aria-label="Updates">
          {APP_UPDATES.map((update, index) => (
            <li key={`${update.date}-${update.title}`}>
              <article className="border-2 border-ink bg-surface-2 p-5 dark:border-bone dark:bg-ink-2">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <time
                    dateTime={update.date}
                    className="font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted"
                  >
                    {DATE_FORMAT.format(new Date(`${update.date}T00:00:00Z`))}
                  </time>
                  {index === 0 && (
                    <span className="bg-lime px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                      Latest
                    </span>
                  )}
                  {update.fromFeedback && (
                    <span className="border-2 border-ink px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-fg dark:border-bone">
                      You asked, we shipped
                    </span>
                  )}
                </div>
                <h2 className="mb-2 text-2xl text-fg">{update.title}</h2>
                <p className="text-fg">{update.summary}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-fg-muted">
                  {update.changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
                {update.links && (
                  <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                    {update.links.map((link) => (
                      <Link key={link.href} href={link.href}>
                        {link.label} <span aria-hidden="true">→</span>
                      </Link>
                    ))}
                  </p>
                )}
              </article>
            </li>
          ))}
        </ol>

        <MissingPromptSlot pageId="updates" />

        <p className="text-sm text-fg-muted">
          Spotted something broken or want a feature? <Link href="/feedback">Send feedback</Link>.
        </p>
      </ToolPage>
    </>
  )
}
