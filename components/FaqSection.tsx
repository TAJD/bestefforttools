import type { Faq } from '@/lib/structuredData'

interface FaqSectionProps {
  faqs: Faq[]
  headingId: string
}

export function FaqSection({ faqs, headingId }: FaqSectionProps) {
  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <h2 id={headingId} className="text-xl font-semibold text-fg dark:text-bone">
        Frequently Asked Questions
      </h2>
      <div className="space-y-2">
        {faqs.map((faq) => (
          <details key={faq.question} className="rounded-none border border-ink dark:border-bone">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
              {faq.question}
            </summary>
            <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
