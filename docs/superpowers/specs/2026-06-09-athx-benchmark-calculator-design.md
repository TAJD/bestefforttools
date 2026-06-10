# ATHX Benchmark Calculator — Design Spec

**Date:** 2026-06-09
**Status:** Approved for planning
**Epic:** ATHX tooling & content (this is sub-project #1)
**Route:** `/athx-benchmark-calculator` on ironvolume.com (Next.js 16, App Router)

---

## 1. Purpose & scope

A self-contained, account-free, client-side calculator that turns an athlete's ATHX
benchmark inputs (strength / endurance / metcon-X) into scores, and — once calibration data
exists — a percentile **strength/weakness profile** with projected placings.

It mirrors the existing `app/hyrox-pacing-calculator/` pattern: client tool, URL-encoded
state, shareable result, dynamic OG image, and (later) a chrome-free `/embed` variant as the
referring-domain mechanism.

**This session ships Tier A only** (deterministic raw scores, shareable, indexable). Tier B
(percentile/placing/radar), the `/embed` route, the data verifications, and the broader ATHX
hub/content cluster are tracked as child beads under the ATHX epic and are **not** launch
blockers.

### Two-tier split

- **Tier A — deterministic (no external data):** the three raw zone scores. Fully testable
  and shippable today.
- **Tier B — distribution-dependent (needs calibration data):** percentile, projected placing
  per zone, projected overall rank-sum, and the 0–100 radar. Degrades gracefully — with no
  calibration loaded, the tool shows Tier A and renders an explanatory empty state for the
  Tier B panels (never zeros).

---

## 2. Design principle: be honest about what we don't know

Confidence is a **first-class UI concern**, not a footnote. The ATHX format is reconstructed
from public information; several scoring details are unverified. The tool must surface that
rather than present guesses as fact.

Concretely:

- **Strength total** ships with the per-lift breakdown **always visible**, plus a small
  "scoring interpretation unverified" note. We do not dress up a chosen interpretation as a
  verified ATHX score.
- **Tier B panels** carry provenance ("calibrated against {event}, {date}"), an "outside
  sampled range" badge when a score falls past the p10–p90 anchors, and an explanatory empty
  state when no calibration is loaded.
- A short **"How we calculate this"** disclosure exposes the confidence ledger (§7) — what is
  confirmed vs assumed — instead of burying it.

### Confidence ledger

| Item                                          | Status                                              | Handling                                                                                                                              |
| --------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Rank-sum, lowest wins                         | Confirmed (explicit source + leaderboard structure) | Core model                                                                                                                            |
| One rank per zone (strength = combined total) | Confirmed by format                                 | Core model                                                                                                                            |
| Scoring mode (rank-sum vs points table)       | Unknown                                             | `SCORING_MODE: 'rank_sum' \| 'points_table'` flag; default `'rank_sum'`                                                               |
| Tiebreak rule                                 | Unknown                                             | Document; default to "best single placing"; flagged unverified (display only)                                                         |
| "Total weight" = loads vs tonnage             | Ambiguous                                           | `STRENGTH_TOTAL_MODE: 'loads' \| 'tonnage'` flag; default `'loads'`; verify by reconciling a known athlete's board score against both |
| Endurance start modality                      | Assumed `run`-first                                 | Encoded as labeled default; verify against a live board                                                                               |
| Endurance/metcon transition seconds           | Assumed                                             | Encoded as labeled default                                                                                                            |

---

## 3. Raw score maths (Tier A — deterministic)

### 3.1 Strength total

Tests: 1RM stick press (6 min), 3RM back squat (6 min), 5RM deadlift (8 min).

Athletes typically know their **1RM**, not exact 3RM/5RM loads, so accept a 1RM and estimate
the rep-max load via **inverse Epley**, with a direct-entry toggle per lift:

```
load_at_n_reps = oneRM / (1 + n/30)            // Epley inverse
squat3RMload    = squat1RM   / (1 + 3/30)      // = / 1.10
deadlift5RMload = deadlift1RM / (1 + 5/30)      // = / 1.1667
```

Two interpretations of "total weight lifted", both behind `STRENGTH_TOTAL_MODE`:

```ts
// loads (heaviest bar per lift, summed)  — DEFAULT
strengthTotal = press1RM + squat3RMload + deadlift5RMload
// tonnage (load × reps)
strengthTotal = press1RM * 1 + squat3RMload * 3 + deadlift5RMload * 5
```

**v1 decision:** `STRENGTH_TOTAL_MODE = 'loads'` as a constant in `format-2026.ts` (no
user-facing toggle — users can't judge a mode they don't understand). The per-lift breakdown
is always rendered so the total is self-explaining, and the constant is swappable in one place
once verified. (Bodyweight/division standards do **not** apply to this total.)

### 3.2 Endurance distance

Test: 22 min, alternating run/row, switching every `S` metres (750 individual / 1000 pro).
**Simulate** the alternation rather than averaging — switch cadence and transitions matter.

```ts
const T = 22 * 60 // 1320 s
const S = division === 'pro' ? 1000 : 750 // switch metres
const START_MODE = 'run' // labeled assumption (format-2026.ts)
const tSwitch = ENDURANCE_TRANSITION_SEC // ≈ 6 s, labeled assumption

const sPerM = { run: runPaceSecPerKm / 1000, row: rowPaceSecPer500 / 500 }
let t = 0,
  dist = 0,
  mode = START_MODE
while (t < T) {
  const segTime = S * sPerM[mode]
  if (t + segTime <= T) {
    // full segment fits
    dist += S
    t += segTime
    t += tSwitch
    mode = mode === 'run' ? 'row' : 'run'
  } else {
    // partial final segment
    dist += (T - t) / sPerM[mode]
    t = T
  }
}
return Math.round(dist) // metres
```

### 3.3 Metcon X time

Test: 25-min (1500 s) cap. Stations (individual loads): 45cal ski → 30 DB G2OH @20kg →
30m sandbag @50kg → 30 box jump-overs @24" → 30m dual-DB walking lunge → 30m burpee broad
jump → 45cal ski. (Pro: 22.5kg G2OH, 70kg sandbag, 30" box, double-DB.)

Sum per-station time; cap at 1500 s. Advanced users may enter known **splits**; otherwise
derive from **rates** with labeled, user-overridable defaults:

```ts
// station time
ski erg       = cals / skiCalPerMin * 60
rep stations  = reps / repsPerMin   * 60        // G2OH, box jump-overs
distance/mixed = direct seconds estimate        // sandbag, lunge, burpee broad jump

metconSeconds = Σ stationTime + (stations.length - 1) * TRANSITION_SEC
// if metconSeconds > 1500 → report as capped: reps/percent completed at 1500 s
```

**Default rates (labeled "estimate", overridable):** ski ≈ 16 cal/min, G2OH ≈ 12 reps/min,
box jump-overs ≈ 20 reps/min; direct second-estimates for sandbag / lunge / burpee broad jump.
`METCON_TRANSITION_SEC ≈ 6`.

---

## 4. Percentile, placing & profile (Tier B — DEFERRED to a child bead)

Documented here for continuity; **not built this session.**

### 4.1 Calibration data

```ts
interface ZoneBands {
  p10: number
  p25: number
  p50: number
  p75: number
  p90: number
  fieldSize: number
}
type Calibration = Record<
  Division,
  { strength: ZoneBands; endurance: ZoneBands; metcon: ZoneBands }
>
```

Ingestion (one-off, repeatable per season): scrape one representative event per division via
the **Team Aretas app API** — the leaderboard is JS-rendered, so capture the XHR/JSON the app
fetches; do **not** parse static HTML. Compute bands offline, commit as
`lib/athx/calibration-<event>.ts`, version it, surface "calibrated against {event}, {date}".

### 4.2 Percentile → placing → overall

```ts
pct = interpolatePercentile(score, bands)        // piecewise-linear on the 5 anchors
// direction: higher kg / higher metres = better; lower metcon seconds = better (invert)
projectedPlacing = round((1 - pctBetterIsHigher) * fieldSize) + 1
profileScore     = round(pctBetterIsHigher * 100) // 0–100 per zone
overallRankSum   = Σ projectedPlacing (3 zones)   // lowest = best; ATHX's actual metric
limiter          = zone with min profileScore
```

Tiebreak (display only): projected ties broken by best single zone placing — documented
default, flagged unverified. Scores outside p10–p90 clamp percentile to [0,100] and badge as
"outside sampled range".

**Radar:** custom SVG, **zero new dependencies** (3-axis radar is trivial; no charting lib in
the repo).

---

## 5. Types (single yearly source of truth)

```ts
type Division = 'individual' | 'pro'
type Modality = 'run' | 'row'

interface AthxFormat {
  // lib/athx/format-2026.ts
  season: number
  strength: { totalMode: 'loads' | 'tonnage'; repScheme: { press: 1; squat: 3; deadlift: 5 } }
  endurance: {
    durationSec: 1320
    switchMetres: Record<Division, number>
    startMode: Modality
    transitionSec: number
  }
  metconX: {
    capSec: 1500
    stations: Station[]
    loads: Record<Division, Record<string, number>>
    transitionSec: number
  }
  scoringMode: 'rank_sum' | 'points_table'
}

interface AthleteInputs {
  division: Division
  lifts: {
    press1RM: number
    squat: { value: number; asRepMax: 1 | 3 }
    deadlift: { value: number; asRepMax: 1 | 5 }
  }
  endurance: { runPaceSecPerKm: number; rowPaceSecPer500: number }
  metcon: { mode: 'rates' | 'splits'; rates?: MetconRates; splits?: Record<string, number> }
}

interface BenchmarkResult {
  raw: {
    strengthTotalKg: number
    enduranceMetres: number
    metconSeconds: number
    metconCapped: boolean
  }
  profile?: { strength: number; endurance: number; metcon: number } // 0–100, Tier B
  placing?: { strength: number; endurance: number; metcon: number; overallRankSum: number } // Tier B
  limiter?: 'strength' | 'endurance' | 'metcon'
  calibration?: { event: string; date: string } // Tier B provenance
}
```

---

## 6. Component & module tree (Next.js App Router)

```
app/athx-benchmark-calculator/
  layout.tsx                    // server: SEO metadata + JSON-LD (SoftwareApplication, Breadcrumb, FAQ)
  page.tsx                      // client: 'use client', Suspense-wrapped; orchestrates AthleteInputs state, reads/writes URL
  components/
    DivisionToggle.tsx
    StrengthInputs.tsx          // 1RM / repmax direct-entry toggle per lift
    EnduranceInputs.tsx         // run + row pace inputs
    MetconInputs.tsx            // rates-vs-splits switch; per-station fields
    ResultPanel.tsx             // Tier A raw scores + per-lift breakdown + "interpretation unverified" note (ALWAYS)
    ProfileRadar.tsx            // Tier B — DEFERRED (empty state in v1)
    PlacingPanel.tsx            // Tier B — DEFERRED (empty state in v1)
    ShareBar.tsx                // copy link (+ "embed this" snippet once /embed ships)
  opengraph-image.tsx           // renders via lib/ogCard.tsx

lib/athx/
  format-2026.ts                // format constants (yearly swap); STRENGTH_TOTAL_MODE='loads', labeled assumptions
  scoring.ts                    // pure fns: strengthTotal, enduranceDistance, metconTime (no React)
  scoring.test.ts               // exhaustive Tier A invariant tests (Vitest)
  urlState.ts                   // encode/decode AthleteInputs <-> querystring (readBoundedInt); ?v= version stamp
  urlState.test.ts              // round-trip + bounded-int + version-honour tests
  percentile.ts                 // Tier B — DEFERRED
  calibration-<event>.ts        // Tier B — DEFERRED

# registrations
lib/seoConfigs.ts               // add athxBenchmark SEO entry
config/navigation.ts            // add nav entry
```

**State:** single `AthleteInputs` object in `page.tsx` (`useState`/`useReducer`), debounced
into the URL via `urlState`. All scoring in pure `lib/athx/` functions (unit-testable, no
React). Recompute on input change — **no submit button**, matching the pacing calculator's
feel.

**Repo conventions reused:** `lib/searchParamReader.ts` (`readBoundedInt`), `lib/ogCard.tsx`
(`OG_SIZE`, `OG_CONTENT_TYPE`), `lib/structuredData.ts`
(`softwareApplicationStructuredData`, `breadcrumbStructuredData`, `faqStructuredData`).

---

## 7. Edge cases & validation

- Missing/zero inputs → compute available zones, blank the rest; **never NaN**.
- Metcon over cap → "capped at 25:00 — ~N% complete", not a number > 1500.
- Pro vs individual switches the endurance switch distance (750→1000), metcon loads, and
  (Tier B) which calibration bands apply — re-derive on division change.
- Score outside calibration p10–p90 (Tier B) → clamp percentile to [0,100], badge "outside
  sampled range".
- No calibration loaded → Tier A only; Tier B panels show an explanatory empty state, not
  zeros.
- Shared URL with an older `?v=` scoring version → honour that version so shares stay
  reproducible.

---

## 8. Build order

**v1 (this session's plan — Tier A, shippable & shareable):**

1. `lib/athx/format-2026.ts` + `lib/athx/scoring.ts` + `scoring.test.ts` (Tier A fully testable).
2. `page.tsx` + input components + `ResultPanel` → Tier A live.
3. `lib/athx/urlState.ts` + `urlState.test.ts` + `ShareBar` + `opengraph-image.tsx` → shareable.
4. `layout.tsx` JSON-LD + `lib/seoConfigs.ts` + `config/navigation.ts` → indexable & linked.

**Deferred to child beads under the ATHX epic:**

5. Tier B — calibration scrape → `calibration-<event>.ts`, `percentile.ts`, `ProfileRadar`,
   `PlacingPanel`.
6. `/embed` route (first iframe variant in the repo) + "embed this" snippet in `ShareBar`.
7. Data verifications (rank-sum vs points-table; loads vs tonnage; endurance start modality &
   transition) — reconciled against one live board per division.
8. ATHX hub + pillar + content cluster (HYROX-style hub-and-spoke).

Ship 1–4 first; the tool is useful and indexable on raw scores alone, and Tier B follows once
the calibration scrape is done — no need to block launch on leaderboard data.
