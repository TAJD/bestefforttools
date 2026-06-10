# ATHX Format & SEO Research Dossier

**Date:** 2026-06-09
**Method:** Deep-research harness — 5 search angles → 17 sources fetched → 61 claims → 25 adversarially verified (3-vote) → 21 confirmed, 4 refuted.
**Purpose:** Verified source-of-truth for ATHX blog content (epic `b9n4`) and accuracy input for the benchmark-calculator spec.
**Confidence key:** ✅ high (official + corroborated) · 🟡 medium/inferred · 🚩 unverified — flag in published content.

> **Always label the season.** 2025 and 2026 formats differ materially. Everything below is **2026** unless stated. Per-season workouts live at `athxgames.com/workouts/<year>`.

---

## 1. Format overview ✅

ATHX is a **2.5-hour continuous** hybrid-fitness competition across **six zones**, of which **only three are scored**:

| Zone          | Scored? | Block window                | Metric              |
| ------------- | ------- | --------------------------- | ------------------- |
| Warm-Up       | no      | 30 min                      | —                   |
| **Strength**  | **yes** | 20 min                      | total weight lifted |
| Refuel        | no      | 10 min                      | —                   |
| **Endurance** | **yes** | 30 min (22-min working cap) | total distance      |
| Recovery      | no      | 30 min                      | —                   |
| **MetCon X**  | **yes** | 30 min (25-min cap)         | time to complete    |

Branding: "ATHX Games," **powered by adidas**. Live-scoring via **Team Aretas** (`team-aretas.com`, e.g. "ATHX Games – Individual Birmingham") **and** ATHX's own native Laravel leaderboard at `athxgames.com/individual-leaderboards`.

---

## 2. Scored zones — 2026 spec

### 2.1 Strength ✅ — 20-min cap, three windows, scored as TOTAL WEIGHT LIFTED

| Window    | Lift                 |
| --------- | -------------------- |
| 0–6 min   | **1RM strict press** |
| 6–12 min  | **3RM back squat**   |
| 12–20 min | **5RM deadlift**     |

- **Score = sum of the heaviest bar per lift** (press 1RM + squat 3RM load + deadlift 5RM load). ✅ **NOT tonnage (load × reps).** (2025 "combined weight of max lifts" + 2026 "total weight lifted" + FindYourEdge explicit disambiguation.)
- Movement standards: strict press **begins in the rack, walked to front rack, no dip / leg drive**; back squat to **hip crease below top of knee (below parallel)**; deadlift **every rep starts on the ground, max 5-second pause between reps, hands outside knees, sumo not allowed**.
- ⚠️ Official term is **"strict press"** (the design spec's "stick press" is a misnomer — correct it).
- 🚩 A BLK BOX secondary said deadlift "12–18 min" — **refuted 0-3**; the window ends at **20:00**.

### 2.2 Endurance ✅ — 22-min working cap, RUN-then-ROW, scored as TOTAL DISTANCE

- Alternating **run / row**, max distance in 22 min. **Individuals (and Team athlete A) start on the RUN** (carrying a baton); Team athlete B starts on the row. ✅ (resolves the "which starts first" unknown.)
- **Swap distance by category:** LITE **500 m** (2 laps) · ATHX/standard **750 m** (3 laps) · PRO **1,000 m** (4 laps). The swap distance applies to **both** the run and row legs.
- Score = total combined metres (run + row).

### 2.3 MetCon X 🟡 — 25-min cap, scored by TIME

Verified **individual** stations & loads (M / F gender split _within_ the individual format — not separate divisions):

| Station                                              | Individual load/target                      |
| ---------------------------------------------------- | ------------------------------------------- |
| Ski-erg                                              | **M 45 cal / F 30 cal**                     |
| 30× single-arm **alternating** DB ground-to-overhead | M 20 kg / F 12.5 kg                         |
| 30 m sandbag carry                                   | M 50 kg / F 30 kg                           |
| 30 box jump-overs                                    | M 24″ / F 20″                               |
| DB walking lunges                                    | 🚩 reps/distance not independently verified |
| Burpee broad jumps                                   | 🚩 reps/distance not independently verified |

- 🚩 The design spec's **closing 45-cal ski-erg** (7th station) and exact **lunge/burpee** rep/distance figures are **not verified for the individual division** — a refuted BLK BOX "60 cal / 420 reps / 7 stations" set (vote 0-3) was a team/pairs or generalized reference. **Pull the exact individual rep scheme directly from `athxgames.com/workouts/2026` before publishing.**
- **PRO** raises standards: GTOH → **dual DB** M 22.5 kg / F 15 kg; sandbag M 70 kg / F 40 kg; box M 30″ / F 24″. (LITE = single-arm no-alternation M 15 kg / F 7.5 kg.)

---

## 3. Divisions & gender 🟡

- Verified divisions: **LITE**, **ATHX/standard (individual)**, **PRO**, plus **Pairs/Teams** (Team A runs / Team B rows; ~60-cal ski & dual-athlete rep variants). 🚩 **Age-group** rules and full pairs/team rep schemes were **not** verified — treat as unverified.
- **M/F gender splits** exist _within_ each division (loads, ski-erg cals). These are **not** divisions. The calculator therefore needs **both `division` and `gender`** inputs (gender changes the ski-erg cal target and prescribed loads → affects the MetCon-X time computation).

---

## 4. Scoring & ranking 🟡 / 🚩

- **Overall = rank-sum.** The leaderboard has columns `Rank, User, Event, Country, Year, Division, Strength, Endurance, MetCon X, Points`. Each zone cell shows **placing (raw result)** — e.g. Strength `10 (295KG)`, Endurance `3 (4.844KM)`, MetCon X `3 (09:24)`, **Points `16`** (= 10+3+3). **Lower Points = better.** 🟡 Strongly corroborated by the internal arithmetic + theProgrm's worked example, **but the aggregation method is not stated verbatim** on any official page (verifier vote 2-1).
- **Tiebreak: 🚩 genuinely unpublished.** The design spec's "best single placing" default is a **guess** — label any tiebreak statement as unverified.

### Tier B calibration is now de-risked

`athxgames.com/individual-leaderboards` exposes **raw zone results + placings + Points** in a tabular (Laravel) page — exactly the percentile-band data Tier B needs, and it confirms rank-sum. Scrape this **and/or** `team-aretas.com` event pages.

---

## 5. Season delta (2025 → 2026) ✅ — strong content angle

|           | 2025                                                        | 2026                                              |
| --------- | ----------------------------------------------------------- | ------------------------------------------------- |
| Strength  | **2 lifts**: 6-min back squat 5RM + 6-min strict press 10RM | **3 lifts**: press 1RM / squat 3RM / deadlift 5RM |
| Endurance | **run + bike** (12-min run, 2-min rest, 12-min bike)        | **run + row** (22-min alternating)                |

The validates the yearly-swap design (`format-<year>.ts`) and is itself a publishable "what changed" angle.

---

## 6. Timeliness hook ✅

**US debut: "ATHX Invitational: Miami Beach," March 21–22, 2026** (Breakwater Hospitality Group, powered by adidas) — ATHX's first US event. 🚩 A circulating "10 Oct 2026 / Miami Beach Convention Center" date was **refuted (1-2)** — do not use it.

---

## 7. SEO & competitive landscape 🟡

- Field is **thin, explainer/listicle-dominated.** Competitors: BOXROX ("Everything You Need to Know About ATHX"), BLK BOX (2 education posts), theProgrm ("What is ATHX"), FindYourEdge (Miami 2026 guide), iFitness Mag, FitGearSource, sustainhealth.fit (ATHX vs HYROX), thelousaway.com (a training plan).
- **Gaps nobody owns** (our wedge):
  1. **A clear scoring explainer** (rank-sum + "loads not tonnage") — _the single biggest gap._ No competitor explains it cleanly.
  2. **Calculators** (benchmark, pacing) — nobody has tools.
  3. **Pacing strategy** (endurance metres targets, MetCon-X splits).
  4. **Structured training programming** by zone.
- 🚩 **No quantitative demand data survived verification.** Do **not** publish "search volume is growing / X ranks #1" claims without a dedicated Ahrefs/Semrush/Google-Trends pull.

---

## 8. Open questions (need direct confirmation)

1. Exact **tiebreak** rule for equal Points.
2. Definitive **aggregation** method (rank-sum vs weighted points table) — official site shows the result, not the formula.
3. **Age-group** division rules + full **pairs/team** rep schemes.
4. Real **search-volume / interest-trend** numbers for ATHX terms.
5. Exact **MetCon-X individual** rep scheme for lunges / burpee broad jumps and whether a closing ski-erg exists.

---

## 9. Impact on the benchmark-calculator spec (`bl7v`) — partially resolves `p8bt`

| Spec confidence-ledger item            | New status                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| `STRENGTH_TOTAL_MODE` loads vs tonnage | ✅ **Confirmed `'loads'`** (summed heaviest bars) — our default was right        |
| Endurance start modality               | ✅ **Confirmed `run`-first** (individuals)                                       |
| `SCORING_MODE` rank-sum vs points      | 🟡 **rank-sum corroborated** (keep "inferred, not officially stated")            |
| Tiebreak rule                          | 🚩 still **unpublished** — keep unverified                                       |
| Term "stick press"                     | ⚠️ correct to **"strict press"**                                                 |
| Missing input                          | ➕ add **`gender: 'M' \| 'F'`** (ski-erg cal + loads)                            |
| Divisions                              | ➕ note **LITE** exists; age-group unverified                                    |
| MetCon-X stations                      | 🚩 verify exact individual lunge/burpee/closing-ski from `workouts/2026`         |
| Tier B calibration source              | ➕ `athxgames.com/individual-leaderboards` (native, tabular) + `team-aretas.com` |

---

## 10. Primary sources

- `athxgames.com/` · `/workouts/2026` · `/workouts/2025` · `/movement-standards/2026` · `/individual-leaderboards` (all **primary/official**)
- `team-aretas.com/competitions/1890` (primary — scoring host)
- Corroboration (secondary/blog): boxrox.com, blkboxfitness.com (⚠️ internal inconsistencies — prefer official numbers), theprogrm.com, findyouredge.app, fitgearsource.com, sustainhealth.fit, thelousaway.com
