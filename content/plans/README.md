# Content plans — HYROX cluster + Deck of cards

Per-post briefs for the two open content epics. **One brief per post**, named
`<slug>.md`. A writer (Opus session) reads the brief for the post it owns, reads this
README for shared conventions, then produces `content/blog/<slug>.mdx`.

This is a planning artifact, not shipped content. It is reviewed before any prose is
written. Briefs are intentionally prescriptive: slugs, internal links, and FAQ targets are
fixed here so the cluster is internally consistent no matter which session writes which post.

---

## Slug registry (fixed — do not improvise slugs)

The filename slug **is** the URL (`/blog/<slug>`) and the cross-link target. They are frozen
here so spokes can link to each other before every post exists.

### HYROX cluster (epic `5riq`)

| Bead   | Role       | Slug                                            |
| ------ | ---------- | ----------------------------------------------- |
| `gw0p` | Pillar/hub | `complete-guide-to-hyrox-training`              |
| `s3mz` | Spoke      | `hyrox-skierg-technique-training`               |
| `0zkg` | Spoke      | `hyrox-rowing-technique-pacing`                 |
| `98yb` | Spoke      | `hyrox-sled-push-pull-technique-home`           |
| `qdgw` | Spoke      | `hyrox-wall-balls-lunges-farmers-carry-burpees` |
| `l9eo` | Spoke      | `how-to-train-for-hyrox-at-home`                |
| `twdf` | Spoke      | `hyrox-training-plan-8-week-beginner`           |
| `x38m` | Spoke      | `hyrox-equipment-guide-what-you-need`           |

### Deck of cards cluster (epic `x99f`)

| Bead   | Role          | Slug                                |
| ------ | ------------- | ----------------------------------- |
| `c8tm` | Explainer/hub | `how-to-do-a-deck-of-cards-workout` |
| `wke0` | Themed page   | `kettlebell-deck-of-cards-workout`  |
| `xg81` | Themed page   | `bodyweight-deck-of-cards-workout`  |
| `hjlg` | Themed page   | `hyrox-deck-of-cards-workout`       |

## Tool & existing-post routes (for internal links)

Tools (live pages):

- Workout Generator → `/workout-generator`
- HYROX Workout Generator → `/hyrox-workout-generator`
- HYROX Pacing Calculator → `/hyrox-pacing-calculator`
- Deck of Cards Generator → `/deckofcards` _(note: NOT `/deck-of-cards`)_
- Core Activation → `/core-activation`

Existing related posts (already published — link to these, do not rewrite them):

- `/blog/how-to-pace-a-hyrox-race` — race-day pacing (the canonical pacing post)
- `/blog/hyrox-workout-generator-race-training-tool` — generator explainer
- `/blog/deck-of-cards-workout-generator-random-training` — deck generator explainer
- `/blog/april-2026-programming-kb-pentathlon-hyrox`
- `/blog/work-capacity-training-complete-guide`
- `/blog/amrap-vs-emom-vs-21-15-9-workout-formats-explained`

---

## Link map (hub-and-spoke — wire exactly this)

**HYROX pillar (`gw0p`) is the hub.** It links _down_ to all 7 spokes and to both HYROX
tools and the existing pacing post. Every spoke links _up_ to the pillar (in the intro and
again in a closing "Keep reading" block) plus _laterally_ to its listed siblings.

```
complete-guide-to-hyrox-training (PILLAR)
  ├─ down → all 7 spokes + /hyrox-workout-generator + /hyrox-pacing-calculator
  │         + /blog/how-to-pace-a-hyrox-race
  ├─ skierg  ←→ rowing            (both ergometers — link each other)
  ├─ sled    ←→ at-home, equipment
  ├─ remaining-stations (qdgw) ←→ skierg, sled, rowing
  ├─ at-home ←→ equipment, sled, remaining-stations
  ├─ 8-week-plan → pillar, at-home, all station spokes, both tools
  └─ equipment → at-home, sled, 8-week-plan
```

**Deck explainer (`c8tm`) is the hub** for its cluster. It links to all 3 themed pages and
to `/deckofcards`. The HYROX-style section also links to the HYROX pillar and
`/hyrox-workout-generator`. Each themed page links _up_ to the explainer and to `/deckofcards`;
`hyrox-deck-of-cards-workout` (`hjlg`) additionally links to the pillar and HYROX generator.

Cross-cluster bridge: `hyrox-deck-of-cards-workout` ↔ `complete-guide-to-hyrox-training`.

> Inbound links from existing pages/tool pages are a separate epic (`y4c3`, deferred). These
> briefs only own outbound links _from the new posts_. Do not edit tool pages or existing posts.

---

## Frontmatter contract

Mirror `content/blog/how-to-pace-a-hyrox-race.mdx`. Required keys:

```yaml
---
title: <≤ 60 chars, includes primary keyword, no "| Iron Volume" suffix>
description: <140–160 chars, includes primary keyword, action-oriented>
date: 2026-06-02
author: Iron Volume
category: HYROX # or "Workouts" for the deck cluster
tags:
  - <4–6 tags; reuse existing tags where possible for getRelatedPosts() scoring>
faqs:
  - question: <PAA-style question>
    answer: <2–4 sentence answer; first sentence answers directly>
  # 4–6 FAQs per post — see each brief for the target questions
---
```

Rules:

- **Do NOT use `howTo` frontmatter.** HowTo rich results were retired; the SEO brief
  forbids HowTo schema. Procedural content goes in prose + an ordered list, not `howTo`.
  (`faqs` → FAQPage JSON-LD is fine and wanted.)
- `image` is omitted — it auto-defaults to the per-post dynamic OG card.
- First body line after frontmatter: the auto hero image, exactly as the pacing post does:
  ```
  {/* hero-image:auto */}
  ![<Title> hero image](/blog/<slug>/opengraph-image)
  ```
- Tags: prefer reusing existing tags (`HYROX`, `Pacing Strategy`, `Race Preparation`,
  `Competition Training`, etc.) so related-posts scoring connects the cluster.

## House style (match the existing posts)

- Voice: direct, practical, second person ("you"), British spelling (kilometre, metre).
- One `# H1` is rendered from `title`; **do not add a second H1**. Sections are `##` / `###`.
- Use tables for splits/weights/schedules; bold lead-ins for scannable list items.
- Internal links inline as markdown: `[HYROX Pacing Calculator](/hyrox-pacing-calculator)`.
- End every post with a short CTA paragraph pointing at the most relevant tool.
- **No fabricated stats, studies, or world records.** Division weights/distances are factual
  (see the equipment brief for the canonical table) — get them right. If unsure of a number,
  describe it qualitatively rather than inventing a figure.
- Deterministic prose only — no "as of today" / dated claims that rot.

## Writer protocol (for the spawned Opus session)

1. Read this README + your single assigned brief. Do not write any post you weren't assigned.
2. Create **only** `content/blog/<your-slug>.mdx`. Do not touch other posts, tools, beads,
   `lib/`, or config.
3. Prefix every shell command with `rtk`. Stay on your branch. Do not run `bd`.
4. Self-check before finishing: frontmatter parses, all internal links use the routes above,
   word count in range, FAQs present, no second H1, no `howTo` key.
5. Commit and push your branch. Do **not** open a PR (the main session handles PRs/merge/beads).

## Schema (automatic — nothing to author)

`BlogPosting` + `BreadcrumbList` JSON-LD are generated from frontmatter by
`app/blog/[slug]/page.tsx`. `faqs` becomes `FAQPage`. Writers only fill frontmatter correctly.
