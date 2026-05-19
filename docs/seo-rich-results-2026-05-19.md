# SEO Rich-Results Validation Report — 2026-05-19

Audit of five blog posts shipped under epic `bestefforttools-xh9`.
Validation performed by programmatic HTML fetch + JSON-LD parse; no Google Rich Results Test API used.

---

## Methodology

For each URL:
1. `curl -L` fetched the live HTML (following Vercel's 307 redirect `ironvolume.com` → `www.ironvolume.com`).
2. All `<script type="application/ld+json">` blocks were regex-extracted and parsed with `json.loads`.
3. Each parsed payload was validated against Google's [HowTo](https://developers.google.com/search/docs/appearance/structured-data/how-to), [FAQPage](https://developers.google.com/search/docs/appearance/structured-data/faqpage), [Article/BlogPosting](https://developers.google.com/search/docs/appearance/structured-data/article), and [BreadcrumbList](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) rich-result requirements.
4. `og:image` and `twitter:image` URLs were checked with `curl -I -L` for HTTP 200 and `image/png` content-type; PNG IHDR bytes confirmed dimensions.

**Legend:** ✅ PASS — ⚠️ WARN (recommended field absent; won't block rich result) — ❌ FAIL (required field missing)

---

## Post 1 — 20-Minute WOD Quick WOD Templates

**URL:** `https://ironvolume.com/blog/20-minute-workout-quick-wod-templates`
**Expected schemas:** HowTo + FAQPage + BlogPosting + BreadcrumbList
**JSON-LD blocks found:** 4

### BlogPosting ✅ PASS

| Field | Value | Status |
|---|---|---|
| `@type` | `BlogPosting` | ✅ |
| `headline` | "20-Minute WOD - 5 Quick Workouts That Actually Train You" | ✅ |
| `image` | `https://ironvolume.com/blog/20-minute-workout-quick-wod-templates/opengraph-image` → 200 PNG 1200×630 | ✅ |
| `datePublished` | `2026-04-27T00:00:00.000Z` | ✅ |
| `author` | `Organization: Iron Volume` | ✅ |
| `publisher` | `Organization: Iron Volume` with `logo.url` | ✅ |

### BreadcrumbList ✅ PASS

3-level list: Home → Blog → Post. All `item` URLs absolute. ✅

### FAQPage ✅ PASS

5 Q&A pairs. Each `Question` has `name` and `acceptedAnswer` with `@type: "Answer"` and `text`. No HTML markup in answer text. ✅

### HowTo ⚠️ WARN

| Field | Value | Status |
|---|---|---|
| `@type` | `HowTo` | ✅ |
| `name` | "How to pick and run a 20-minute WOD" | ✅ |
| `description` | Present | ✅ |
| `totalTime` | `PT20M` (valid ISO 8601) | ✅ |
| `step` | 5 × `HowToStep` with `name` + `text` | ✅ |
| `image` (root) | **absent** | ⚠️ |
| `HowToStep[*].url` | **absent on all 5 steps** | ⚠️ |

**Remediation:** Add `image` (the post's OG image URL) to `howToStructuredData()` in `lib/structuredData.ts`. Optionally add `url` per step (e.g. `#step-1` anchor) in the MDX frontmatter schema.

### OG / Twitter meta ✅ PASS

| Tag | Value | HTTP status |
|---|---|---|
| `og:image` | `https://ironvolume.com/blog/20-minute-workout-quick-wod-templates/opengraph-image` | 200 PNG 1200×630 |
| `twitter:image` | same | 200 PNG 1200×630 |
| `twitter:card` | `summary_large_image` | ✅ |

---

## Post 2 — Bodyweight Workout Generator (No Equipment)

**URL:** `https://ironvolume.com/blog/bodyweight-workout-generator-no-equipment-wods`
**Expected schemas:** HowTo + FAQPage + BlogPosting + BreadcrumbList
**JSON-LD blocks found:** 4

### BlogPosting ✅ PASS

| Field | Value | Status |
|---|---|---|
| `@type` | `BlogPosting` | ✅ |
| `headline` | "Bodyweight Workout Generator - 6 No-Equipment WODs" | ✅ |
| `image` | `https://ironvolume.com/blog/bodyweight-workout-generator-no-equipment-wods/opengraph-image` → 200 PNG 1200×630 | ✅ |
| `datePublished` | `2026-04-25T00:00:00.000Z` | ✅ |
| `author` | `Organization: Iron Volume` | ✅ |
| `publisher` | `Organization: Iron Volume` with `logo.url` | ✅ |

### BreadcrumbList ✅ PASS

3-level list: Home → Blog → Post. ✅

### FAQPage ✅ PASS

5 Q&A pairs. All fields valid. ✅

### HowTo ⚠️ WARN

| Field | Value | Status |
|---|---|---|
| `@type` | `HowTo` | ✅ |
| `name` | "How to build a balanced bodyweight WOD" | ✅ |
| `description` | Present | ✅ |
| `totalTime` | `PT15M` (valid ISO 8601) | ✅ |
| `step` | 5 × `HowToStep` with `name` + `text` | ✅ |
| `image` (root) | **absent** | ⚠️ |
| `HowToStep[*].url` | **absent on all 5 steps** | ⚠️ |

**Remediation:** Same as Post 1 — add `image` to `howToStructuredData()` generator.

### OG / Twitter meta ✅ PASS

| Tag | Value | HTTP status |
|---|---|---|
| `og:image` | `https://ironvolume.com/blog/bodyweight-workout-generator-no-equipment-wods/opengraph-image` | 200 PNG 1200×630 |
| `twitter:image` | same | 200 PNG 1200×630 |
| `twitter:card` | `summary_large_image` | ✅ |

---

## Post 3 — Dumbbell-Only Workouts (One Pair)

**URL:** `https://ironvolume.com/blog/dumbbell-only-workouts-one-pair-wods`
**Expected schemas:** HowTo + FAQPage + BlogPosting + BreadcrumbList
**JSON-LD blocks found:** 4

### BlogPosting ✅ PASS

| Field | Value | Status |
|---|---|---|
| `@type` | `BlogPosting` | ✅ |
| `headline` | "Dumbbell-Only Workouts - 6 WODs With One Pair of Dumbbells" | ✅ |
| `image` | `https://ironvolume.com/blog/dumbbell-only-workouts-one-pair-wods/opengraph-image` → 200 PNG 1200×630 | ✅ |
| `datePublished` | `2026-04-26T00:00:00.000Z` | ✅ |
| `author` | `Organization: Iron Volume` | ✅ |
| `publisher` | `Organization: Iron Volume` with `logo.url` | ✅ |

### BreadcrumbList ✅ PASS

3-level list: Home → Blog → Post. ✅

### FAQPage ✅ PASS

5 Q&A pairs. All fields valid. ✅

### HowTo ⚠️ WARN

| Field | Value | Status |
|---|---|---|
| `@type` | `HowTo` | ✅ |
| `name` | "How to build a single-pair dumbbell WOD" | ✅ |
| `description` | Present | ✅ |
| `totalTime` | `PT15M` (valid ISO 8601) | ✅ |
| `step` | 5 × `HowToStep` with `name` + `text` | ✅ |
| `image` (root) | **absent** | ⚠️ |
| `HowToStep[*].url` | **absent on all 5 steps** | ⚠️ |

**Remediation:** Same as Posts 1–2.

### OG / Twitter meta ✅ PASS

| Tag | Value | HTTP status |
|---|---|---|
| `og:image` | `https://ironvolume.com/blog/dumbbell-only-workouts-one-pair-wods/opengraph-image` | 200 PNG 1200×630 |
| `twitter:image` | same | 200 PNG 1200×630 |
| `twitter:card` | `summary_large_image` | ✅ |

---

## Post 4 — Hotel Room Workouts / Travel WODs

**URL:** `https://ironvolume.com/blog/hotel-room-workouts-travel-wods-small-space`
**Expected schemas:** FAQPage + BlogPosting + BreadcrumbList (no HowTo)
**JSON-LD blocks found:** 3 ✅ (HowTo correctly absent)

### BlogPosting ✅ PASS

| Field | Value | Status |
|---|---|---|
| `@type` | `BlogPosting` | ✅ |
| `headline` | "Hotel-Room Workouts - 5 Travel WODs for Tiny Spaces" | ✅ |
| `image` | `https://ironvolume.com/blog/hotel-room-workouts-travel-wods-small-space/opengraph-image` → 200 PNG | ✅ |
| `datePublished` | `2026-04-29T00:00:00.000Z` | ✅ |
| `author` | `Organization: Iron Volume` | ✅ |
| `publisher` | `Organization: Iron Volume` with `logo.url` | ✅ |

### BreadcrumbList ✅ PASS

3-level list: Home → Blog → Post. ✅

### FAQPage ✅ PASS

5 Q&A pairs. All fields valid: `@type: "FAQPage"`, `mainEntity` array, each `Question` has `name` and `acceptedAnswer` with `@type: "Answer"` and `text`. ✅

### OG / Twitter meta ✅ PASS

| Tag | Value | HTTP status |
|---|---|---|
| `og:image` | `https://ironvolume.com/blog/hotel-room-workouts-travel-wods-small-space/opengraph-image` | 200 PNG 1200×630 |
| `twitter:image` | same | 200 PNG 1200×630 |
| `twitter:card` | `summary_large_image` | ✅ |

---

## Post 5 — Work Capacity Training Complete Guide

**URL:** `https://ironvolume.com/blog/work-capacity-training-complete-guide`
**Expected schemas:** FAQPage + BlogPosting + BreadcrumbList (no HowTo)
**JSON-LD blocks found:** 3 ✅ (HowTo correctly absent)

### BlogPosting ✅ PASS

| Field | Value | Status |
|---|---|---|
| `@type` | `BlogPosting` | ✅ |
| `headline` | "Work Capacity Training - Complete Guide to Lasting Endurance" | ✅ |
| `image` | `https://ironvolume.com/blog/work-capacity-training-complete-guide/opengraph-image` → 200 PNG 1200×630 | ✅ |
| `datePublished` | `2025-11-18T00:00:00.000Z` | ✅ |
| `author` | `Organization: Iron Volume` | ✅ |
| `publisher` | `Organization: Iron Volume` with `logo.url` | ✅ |

### BreadcrumbList ✅ PASS

3-level list: Home → Blog → Post. ✅

### FAQPage ✅ PASS

4 Q&A pairs. All fields valid. ✅

### OG / Twitter meta ✅ PASS

| Tag | Value | HTTP status |
|---|---|---|
| `og:image` | `https://ironvolume.com/blog/work-capacity-training-complete-guide/opengraph-image` | 200 PNG 1200×630 |
| `twitter:image` | same | 200 PNG 1200×630 |
| `twitter:card` | `summary_large_image` | ✅ |

---

## Cross-Cutting Findings

### ⚠️ WARN-A — HowTo root `image` absent (Posts 1–3)

Google's HowTo structured-data documentation lists `image` at the `HowTo` entity root as **Recommended**. All three HowTo blocks omit it. This won't prevent the HowTo rich result from appearing, but adding the image can improve carousel prominence.

**Affected posts:** Posts 1, 2, 3
**Remediation:** In `lib/structuredData.ts`, update `howToStructuredData()` to accept and emit an `image` field; pass `post.ogImage` (or the opengraph-image URL) from `app/blog/[slug]/page.tsx`.

### ⚠️ WARN-B — HowToStep `url` absent (Posts 1–3, 15 steps total)

Google recommends a `url` property per `HowToStep` pointing to an anchor on the page for step-level deep-linking in search carousels. All 15 HowToStep objects omit `url`.

**Affected posts:** Posts 1, 2, 3
**Remediation:** Add `url` to the `BlogHowToStep` type in `lib/blog.ts` and render it in `howToStructuredData()`. Populate from MDX frontmatter (e.g. `url: "#step-1"`) or auto-generate as `${pageUrl}#step-${position}`.

### ⚠️ WARN-C — Canonical URL points to a redirecting domain (all 5 posts)

The HTML `<link rel="canonical">` and all structured-data entity URLs use `https://ironvolume.com/...` (non-www). Vercel serves an HTTP 307 redirect from `ironvolume.com` to `www.ironvolume.com`, meaning the canonical URL itself redirects. Google's guidance states canonical URLs should resolve without a redirect; a canonical that redirects weakens the canonical signal.

**Affected posts:** All 5 (BlogPosting `mainEntityOfPage.@id`, BreadcrumbList `item` values)
**Remediation:** Either (a) update Vercel project config to drop the www-redirect and serve content at `ironvolume.com` as canonical, or (b) update `config.ts` siteUrl to `https://www.ironvolume.com` so all structured data, canonical tags, and OG URLs use the actual serving domain.

---

## Summary Table

| Post | Schemas found | BlogPosting | BreadcrumbList | FAQPage | HowTo | OG/Twitter images |
|---|---|---|---|---|---|---|
| 20-minute-workout-quick-wod-templates | 4 | ✅ | ✅ | ✅ | ⚠️ WARN-A,B | ✅ |
| bodyweight-workout-generator-no-equipment-wods | 4 | ✅ | ✅ | ✅ | ⚠️ WARN-A,B | ✅ |
| dumbbell-only-workouts-one-pair-wods | 4 | ✅ | ✅ | ✅ | ⚠️ WARN-A,B | ✅ |
| hotel-room-workouts-travel-wods-small-space | 3 | ✅ | ✅ | ✅ | N/A | ✅ |
| work-capacity-training-complete-guide | 3 | ✅ | ✅ | ✅ | N/A | ✅ |

**All 5 posts, all 18 JSON-LD blocks parsed without error.**
**Required fields: 0 FAILs across all schemas.**
**Warnings: 3 (WARN-A, WARN-B affect HowTo posts only; WARN-C affects all 5 via canonical domain).**

---

## Recommended Follow-up Issues (file under epic `bestefforttools-xh9`)

| Priority | Title | Scope |
|---|---|---|
| Medium | Add `image` to HowTo root in `howToStructuredData()` | `lib/structuredData.ts` |
| Low | Add `url` per HowToStep in MDX frontmatter + structuredData | `lib/blog.ts`, `lib/structuredData.ts`, 3 MDX files |
| Medium | Resolve canonical-URL/redirect mismatch (config.ts siteUrl or Vercel www-redirect) | `config.ts` / Vercel project settings |
