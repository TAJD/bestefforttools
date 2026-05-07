/**
 * Shared share-payload contract used by every workout generator.
 *
 * Each generator (main / Hyrox WOD / Hyrox Transition / Hyrox Generic / Deck
 * of Cards) builds a `ShareSpec` from its local state. The shared
 * `useWorkoutShare` hook + `WorkoutShareCard` + `WorkoutShareMenu` consume
 * `ShareSpec` and produce identical text / image / link outputs across
 * generators.
 */

export interface ShareRow {
  /** Left column — quantity (e.g. "12 reps", "200m", "30s"). */
  primary: string
  /** Right column — exercise name. */
  secondary: string
}

/** What renders on the branded off-screen image card. */
export interface SharePayload {
  /** Top-right pill (e.g. "AMRAP", "TRANSITION", "COUPLET"). */
  badge: string
  /** Small uppercase tagline above the headline. */
  eyebrow?: string
  /** Large headline. */
  headline: string
  rows: ShareRow[]
  /** Optional footnote (e.g. "3 rounds", "Rotate stations"). */
  footnote?: string
  /** Footer URL shown bottom-left. */
  footerUrl: string
  /** Optional pill shown bottom-right (e.g. "Seed abc123"). */
  footerPill?: string
}

export interface ShareSpec {
  card: SharePayload
  /** Plain-text export header (single line — multi-line callers join with \n). */
  textHeader: string
  /** Optional plain-text footer (joined with \n). */
  textFooter?: string
  /** Lazy URL builder so consumers can read window.location at call time. */
  buildLink: () => string
  /** Filename stem for PNG export — no extension. */
  fileStem: string
}

/** Build the plain-text export string from a ShareSpec. */
export function shareSpecToText(spec: ShareSpec): string {
  const body = spec.card.rows.map((r) => `• ${r.primary} ${r.secondary}`).join('\n')
  const footer = spec.textFooter ? `\n${spec.textFooter}` : ''
  return `${spec.textHeader}\n\n${body}${footer}\n\nGenerated at ironvolume.com`
}
