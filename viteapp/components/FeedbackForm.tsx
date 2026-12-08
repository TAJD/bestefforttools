import { useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'

import { THUMB_CLASSES, LABEL_CLASSES } from '@/components/feedbackStyles'
import { Link } from '@/components/Link'
import { ChoiceChips } from '@/components/ui/choice-chips'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FIELD_LABEL, OPTION_CARD, OPTION_CHECKBOX } from '@/components/ui/tool-panel'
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/
const EMAIL_MAX = 200
const CONSENT =
  "We'll use this address only to reply to this message. It's stored with your feedback, never added to a mailing list, and we'll delete it if you ask in your reply."
const EMAIL_ERROR = 'Enter an email like name@example.com, or untick Email me a reply.'

export function FeedbackForm() {
  const messageId = useId()
  const trapId = useId()
  const emailId = useId()
  const consentId = useId()
  const errorId = useId()
  const emailRef = useRef<HTMLInputElement>(null)
  const retryRef = useRef<HTMLButtonElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const sendingRef = useRef(false)
  const focusSuccessRef = useRef(false)
  const [type, setType] = useState<FeedbackType | ''>('')
  const [message, setMessage] = useState('')
  const [trap, setTrap] = useState('')
  const [wantsReply, setWantsReply] = useState(false)
  const [email, setEmail] = useState('')
  const [emailInvalid, setEmailInvalid] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [doneHeight, setDoneHeight] = useState<number | null>(null)

  if (!isFeedbackEnabled()) return null
  if (doneHeight !== null) {
    return (
      <div style={{ minHeight: doneHeight }}>
        <p
          role="status"
          tabIndex={-1}
          ref={(el) => {
            if (el && focusSuccessRef.current) el.focus()
          }}
          className="font-mono text-sm font-bold text-fg outline-none"
        >
          Sent, thanks!
        </p>
        <Link
          href="/updates"
          className="inline-flex min-h-[44px] items-center font-mono text-sm font-bold text-fg-muted underline hover:text-ink dark:hover:text-bone"
        >
          See what&apos;s new <span aria-hidden="true">→</span>
        </Link>
      </div>
    )
  }

  const canSend = message.trim().length > 0 && !sending

  const focusIsFree = () => {
    const active = document.activeElement
    return !active || active === document.body || (formRef.current?.contains(active) ?? false)
  }

  const finish = () => {
    focusSuccessRef.current = focusIsFree()
    setDoneHeight(formRef.current?.offsetHeight ?? 0)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (sendingRef.current || message.trim().length === 0) return
    if (trap) {
      finish()
      return
    }
    const address = email.trim()
    if (wantsReply && (address.length > EMAIL_MAX || !EMAIL_PATTERN.test(address))) {
      setEmailInvalid(true)
      emailRef.current?.focus()
      return
    }
    setEmailInvalid(false)
    sendingRef.current = true
    setSending(true)
    setFailed(false)
    const ok = await submitFeedback({
      generatorId: 'feedback-page',
      trigger: 'page',
      sourceUrl: 'https://www.ironvolume.com/feedback',
      body: message.trim(),
      type: type || undefined,
      submitterLabel: wantsReply ? address : undefined,
    })
    sendingRef.current = false
    setSending(false)
    if (ok) {
      finish()
      return
    }
    setAttempt((n) => n + 1)
    setFailed(true)
    if (focusIsFree()) setTimeout(() => retryRef.current?.focus(), 0)
  }

  const clearSelectedType = (event: MouseEvent) => {
    const target = event.target
    if (!(target instanceof HTMLInputElement) || target.type !== 'radio') return
    const label = target.closest('label')?.textContent
    if (TYPE_OPTIONS.find((o) => o.label === label)?.value === type) setType('')
  }

  const blockWhenDisabled = (event: MouseEvent) => {
    if (!canSend) event.preventDefault()
  }

  return (
    <form ref={formRef} noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div onClick={clearSelectedType}>
        <ChoiceChips<FeedbackType | ''>
          legend="What's this about?"
          options={TYPE_OPTIONS}
          value={type}
          onChange={setType}
        />
      </div>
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
      <label className={OPTION_CARD}>
        <input
          type="checkbox"
          className={OPTION_CHECKBOX}
          checked={wantsReply}
          onChange={(e) => {
            setWantsReply(e.target.checked)
            setEmailInvalid(false)
          }}
        />
        Email me a reply
      </label>
      {wantsReply && (
        <div>
          <label htmlFor={emailId} className={FIELD_LABEL}>
            Your email
          </label>
          <Input
            id={emailId}
            ref={emailRef}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            maxLength={EMAIL_MAX}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setEmailInvalid(false)
            }}
            aria-invalid={emailInvalid || undefined}
            aria-describedby={emailInvalid ? `${consentId} ${errorId}` : consentId}
          />
          <p id={consentId} className="mt-2 text-xs text-fg-muted">
            {CONSENT}
          </p>
        </div>
      )}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor={trapId}>Leave this empty</label>
        <input
          id={trapId}
          type="text"
          name="hp_contact_url"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
        />
      </div>
      <div>
        <button
          type="submit"
          aria-disabled={!canSend}
          onClick={blockWhenDisabled}
          className={`${THUMB_CLASSES} px-4 aria-disabled:opacity-50`}
        >
          {sending ? 'Sending…' : 'Send'}
        </button>
        <div aria-live={failed ? undefined : 'polite'} className="mt-2 min-h-[96px]">
          {emailInvalid && (
            <span id={errorId} className={LABEL_CLASSES}>
              {EMAIL_ERROR}
            </span>
          )}
          {failed && (
            <div key={attempt} role="alert" className="flex flex-wrap items-center gap-2">
              <span className={LABEL_CLASSES}>Couldn&apos;t send. Your message is still here.</span>
              <button
                ref={retryRef}
                type="submit"
                aria-disabled={!canSend}
                onClick={blockWhenDisabled}
                className={`${THUMB_CLASSES} px-3 aria-disabled:opacity-50`}
              >
                {sending ? 'Sending…' : 'Retry'}
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  )
}
