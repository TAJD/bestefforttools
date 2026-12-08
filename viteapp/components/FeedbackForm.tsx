import { useId, useRef, useState, type FormEvent } from 'react'

import { THUMB_CLASSES, LABEL_CLASSES } from '@/components/feedbackStyles'
import { ChoiceChips } from '@/components/ui/choice-chips'
import { Textarea } from '@/components/ui/textarea'
import { FIELD_LABEL } from '@/components/ui/tool-panel'
import { isFeedbackEnabled, submitFeedback, type SubmitFeedbackInput } from '@/lib/feedbackClient'

type FeedbackType = NonNullable<SubmitFeedbackInput['type']>

const TYPE_OPTIONS: readonly { value: FeedbackType; label: string }[] = [
  { value: 'bug', label: 'Bug' },
  { value: 'idea', label: 'Idea' },
  { value: 'missing', label: "Something's missing" },
  { value: 'praise', label: 'Praise' },
]

const PLACEHOLDERS: Record<FeedbackType | '', string> = {
  bug: 'What happened, and what did you expect?',
  idea: 'What would make Iron Volume better?',
  missing: 'What tool or option should we add?',
  praise: "What's working for you?",
  '': 'Tell us anything.',
}

const focusOnMount = (el: HTMLElement | null) => el?.focus()

export function FeedbackForm() {
  const messageId = useId()
  const trapId = useId()
  const retryRef = useRef<HTMLButtonElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const sendingRef = useRef(false)
  const [type, setType] = useState<FeedbackType | ''>('')
  const [message, setMessage] = useState('')
  const [trap, setTrap] = useState('')
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const [done, setDone] = useState(false)

  if (!isFeedbackEnabled()) return null
  if (done) {
    return (
      <p
        role="status"
        tabIndex={-1}
        ref={focusOnMount}
        className="min-h-[44px] font-mono text-sm font-bold text-fg outline-none"
      >
        Sent, thanks!
      </p>
    )
  }

  const canSend = message.trim().length > 0 && !sending

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (sendingRef.current || message.trim().length === 0) return
    if (trap) {
      setDone(true)
      return
    }
    sendingRef.current = true
    setSending(true)
    const focusWasInForm = formRef.current?.contains(document.activeElement) ?? false
    const ok = await submitFeedback({
      generatorId: 'feedback-page',
      trigger: 'page',
      sourceUrl: 'https://www.ironvolume.com/feedback',
      body: message.trim(),
      type: type || undefined,
    })
    sendingRef.current = false
    setSending(false)
    if (ok) {
      setFailed(false)
      setDone(true)
      return
    }
    setFailed(true)
    if (focusWasInForm) setTimeout(() => retryRef.current?.focus(), 0)
  }

  return (
    <form ref={formRef} noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <ChoiceChips<FeedbackType | ''>
        legend="What's this about?"
        options={TYPE_OPTIONS}
        value={type}
        onChange={setType}
      />
      <div>
        <label htmlFor={messageId} className={FIELD_LABEL}>
          Your message
        </label>
        <Textarea
          id={messageId}
          rows={5}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={PLACEHOLDERS[type]}
          className="w-full"
        />
      </div>
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor={trapId}>Leave this empty</label>
        <input
          id={trapId}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          aria-disabled={!canSend}
          onClick={(e) => {
            if (!canSend) e.preventDefault()
          }}
          className={`${THUMB_CLASSES} px-4 aria-disabled:opacity-50`}
        >
          {sending ? 'Sending…' : 'Send'}
        </button>
        <div
          aria-live="polite"
          role={failed ? 'alert' : undefined}
          className="flex min-h-[44px] items-center gap-2"
        >
          {failed && (
            <>
              <span className={LABEL_CLASSES}>Couldn&apos;t send. Your message is still here.</span>
              <button
                ref={retryRef}
                type="submit"
                aria-disabled={sending}
                className={`${THUMB_CLASSES} px-3 aria-disabled:opacity-50`}
              >
                Retry
              </button>
            </>
          )}
        </div>
      </div>
    </form>
  )
}
