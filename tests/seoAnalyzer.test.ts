/**
 * SEO Analyzer Tests
 */

import { describe, it, expect } from 'vitest'
import {
  checkHeadingHierarchy,
  checkContentFreshness,
  checkDuplicateContent,
  checkKeywordDensity,
  checkStructuredDataValidation,
  checkImageOptimization,
  checkInternalLinkStructure,
  checkFeaturedSnippetOpportunity,
  checkSentenceLength,
} from '../lib/seoAnalyzer'

// ============================================================================
// 1. Heading Hierarchy Validation Tests
// ============================================================================

describe('checkHeadingHierarchy', () => {
  it('should pass for proper H2 > H3 > H4 hierarchy', () => {
    const content = `
## Introduction
Some text here.

### Details
More details.

### Another Section
Content.

## Conclusion
Final thoughts.
    `
    const result = checkHeadingHierarchy(content)
    expect(result.score).toBe('pass')
  })

  it('should fail when skipping heading levels (H2 to H4)', () => {
    const content = `
## Introduction
Some text.

#### Skipped H3
This skips H3.
    `
    const result = checkHeadingHierarchy(content)
    expect(result.score).toBe('fail')
    expect(result.message).toContain('skipped')
  })

  it('should warn when H3 appears before any H2', () => {
    const content = `
### Subsection First
This appears before H2.

## Main Section
Now the H2.
    `
    const result = checkHeadingHierarchy(content)
    expect(result.score).toBe('warning')
  })

  it('should pass for content with only H2 headings', () => {
    const content = `
## First Section
Content.

## Second Section
More content.

## Third Section
Final content.
    `
    const result = checkHeadingHierarchy(content)
    expect(result.score).toBe('pass')
  })

  it('should handle empty content', () => {
    const result = checkHeadingHierarchy('')
    expect(result.score).toBe('warning')
  })
})

// ============================================================================
// 2. Content Freshness Tests
// ============================================================================

describe('checkContentFreshness', () => {
  it('should pass for content published within last 6 months', () => {
    const recentDate = new Date()
    recentDate.setMonth(recentDate.getMonth() - 3)
    const result = checkContentFreshness(recentDate.toISOString().split('T')[0])
    expect(result.score).toBe('pass')
  })

  it('should warn for content between 6-12 months old', () => {
    const oldDate = new Date()
    oldDate.setMonth(oldDate.getMonth() - 9)
    const result = checkContentFreshness(oldDate.toISOString().split('T')[0])
    expect(result.score).toBe('warning')
  })

  it('should fail for content older than 12 months', () => {
    const veryOldDate = new Date()
    veryOldDate.setMonth(veryOldDate.getMonth() - 15)
    const result = checkContentFreshness(veryOldDate.toISOString().split('T')[0])
    expect(result.score).toBe('fail')
  })

  it('should handle invalid date gracefully', () => {
    const result = checkContentFreshness('invalid-date')
    expect(result.score).toBe('warning')
  })
})

// ============================================================================
// 3. Duplicate Content Detection Tests
// ============================================================================

describe('checkDuplicateContent', () => {
  const allPosts = [
    {
      slug: 'post-1',
      title: 'How to Build a Workout Generator',
      description: 'Learn how to create custom workout routines with our free tool.',
    },
    {
      slug: 'post-2',
      title: 'HYROX Training Guide',
      description: 'Complete guide to HYROX race preparation and training.',
    },
    {
      slug: 'post-3',
      title: 'Core Activation Exercises',
      description: 'Daily core activation routine for better performance.',
    },
  ]

  it('should pass when title and description are unique', () => {
    const result = checkDuplicateContent(
      'post-1',
      'How to Build a Workout Generator',
      'Learn how to create custom workout routines with our free tool.',
      allPosts
    )
    expect(result.score).toBe('pass')
  })

  it('should fail when title matches another post', () => {
    const result = checkDuplicateContent(
      'post-new',
      'How to Build a Workout Generator', // Duplicate title
      'A completely different description.',
      allPosts
    )
    expect(result.score).toBe('fail')
    expect(result.message).toContain('title')
  })

  it('should fail when description matches another post', () => {
    const result = checkDuplicateContent(
      'post-new',
      'Unique Title Here',
      'Complete guide to HYROX race preparation and training.', // Duplicate description
      allPosts
    )
    expect(result.score).toBe('fail')
    expect(result.message).toContain('description')
  })

  it('should warn for very similar titles (high similarity)', () => {
    const result = checkDuplicateContent(
      'post-new',
      'How to Build a Workout Generator Tool', // Very similar
      'Unique description here.',
      allPosts
    )
    expect(result.score).toBe('warning')
  })
})

// ============================================================================
// 4. Keyword Density Tests
// ============================================================================

describe('checkKeywordDensity', () => {
  it('should pass for optimal keyword density (0.5-4%)', () => {
    // ~80 words with "workout" appearing 2 times = ~2.5% density
    const content = `
This fitness guide covers exercise routines and training methods for athletes.
A proper workout includes warmup phases, main exercises, and cooldown periods.
Rest between sessions allows muscles to recover and grow stronger over time.
Consistent effort leads to improved performance and better health outcomes.
Mix different exercise types for balanced fitness development each week.
One workout per day is usually sufficient for most recreational athletes.
    `
    const result = checkKeywordDensity(content, ['workout'])
    expect(result.score).toBe('pass')
    expect(result.value).toBeDefined()
  })

  it('should warn for very low keyword density', () => {
    // 500+ words with keyword appearing 0 times
    const words = Array(100).fill('lorem ipsum dolor sit amet').join(' ')
    const result = checkKeywordDensity(words, ['workout'])
    expect(result.score).toBe('warning')
    expect(result.message).toContain('low')
  })

  it('should warn for keyword stuffing', () => {
    // Very high density - keyword is most of the content
    const content = `workout workout workout workout workout workout workout workout workout workout`
    const result = checkKeywordDensity(content, ['workout'])
    expect(result.score).toBe('warning')
    expect(result.message).toContain('high')
  })

  it('should calculate density correctly for multiple keywords', () => {
    const content = `
The workout session starts with warmup exercises. Training continues with strength work.
A balanced workout includes both cardio and training elements. Recovery is important.
    `
    const result = checkKeywordDensity(content, ['workout', 'training'])
    // Should return a result with density value
    expect(result.value).toBeDefined()
    expect(result.category).toBe('content')
  })

  it('should handle empty content', () => {
    const result = checkKeywordDensity('', ['workout'])
    expect(result.score).toBe('warning')
  })
})

// ============================================================================
// 5. Structured Data Validation Tests
// ============================================================================

describe('checkStructuredDataValidation', () => {
  it('should pass for valid BlogPosting schema with all fields', () => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Test Article',
      description: 'A test article description',
      author: { '@type': 'Person', name: 'John Doe' },
      datePublished: '2024-01-15',
      dateModified: '2024-01-20',
      image: 'https://example.com/image.jpg',
      publisher: { '@type': 'Organization', name: 'Test Org' },
    }
    const result = checkStructuredDataValidation(schema, 'BlogPosting')
    expect(result.score).toBe('pass')
  })

  it('should fail when required fields are missing', () => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Test Article',
      // Missing: author, datePublished (required fields)
    }
    const result = checkStructuredDataValidation(schema, 'BlogPosting')
    expect(result.score).toBe('fail')
    expect(result.message).toContain('missing')
  })

  it('should warn when recommended fields are missing', () => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Test Article',
      author: { '@type': 'Person', name: 'John' },
      datePublished: '2024-01-15',
      // Missing recommended: description, image, dateModified, publisher
    }
    const result = checkStructuredDataValidation(schema, 'BlogPosting')
    expect(result.score).toBe('warning')
  })

  it('should validate SoftwareApplication schema with all fields', () => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Workout Generator',
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0' },
      aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.5' },
    }
    const result = checkStructuredDataValidation(schema, 'SoftwareApplication')
    expect(result.score).toBe('pass')
  })
})

// ============================================================================
// 6. Image Optimization Tests
// ============================================================================

describe('checkImageOptimization', () => {
  it('should pass for optimized images with alt text and reasonable size', () => {
    const images = [
      { src: '/images/workout.webp', alt: 'Workout demonstration', size: 150000 },
      { src: '/images/exercise.webp', alt: 'Exercise guide', size: 200000 },
    ]
    const result = checkImageOptimization(images)
    expect(result.score).toBe('pass')
  })

  it('should warn for images without alt text', () => {
    const images = [
      { src: '/images/workout.webp', alt: '', size: 150000 },
      { src: '/images/exercise.webp', alt: 'Has alt text', size: 200000 },
    ]
    const result = checkImageOptimization(images)
    expect(result.score).toBe('warning')
    expect(result.message).toContain('alt')
  })

  it('should warn for large images (>500KB)', () => {
    const images = [{ src: '/images/large.jpg', alt: 'Large image', size: 800000 }]
    const result = checkImageOptimization(images)
    expect(result.score).toBe('warning')
    expect(result.message).toContain('large')
  })

  it('should suggest WebP format for non-WebP images', () => {
    const images = [
      { src: '/images/photo.jpg', alt: 'Photo', size: 150000 },
      { src: '/images/graphic.png', alt: 'Graphic', size: 100000 },
    ]
    const result = checkImageOptimization(images)
    expect(result.suggestion).toContain('WebP')
  })

  it('should pass for empty images array with info message', () => {
    const result = checkImageOptimization([])
    expect(result.score).toBe('pass')
  })
})

// ============================================================================
// 7. Internal Link Structure Tests
// ============================================================================

describe('checkInternalLinkStructure', () => {
  const sitePages = [
    '/workout-generator',
    '/hyrox-workout-generator',
    '/deckofcards',
    '/core-activation',
    '/blog/post-1',
    '/blog/post-2',
  ]
  const testSiteUrl = 'https://example.com'

  it('should pass for well-linked content', () => {
    const links = [
      { url: '/workout-generator', text: 'workout generator' },
      { url: '/hyrox-workout-generator', text: 'HYROX training' },
      { url: '/blog/post-1', text: 'related article' },
    ]
    const result = checkInternalLinkStructure(links, sitePages, '/blog/current-post', testSiteUrl)
    expect(result.score).toBe('pass')
  })

  it('should warn for broken internal links', () => {
    const links = [
      { url: '/workout-generator', text: 'workout generator' },
      { url: '/non-existent-page', text: 'broken link' },
    ]
    const result = checkInternalLinkStructure(links, sitePages, '/blog/current-post', testSiteUrl)
    expect(result.score).toBe('warning')
    expect(result.message).toContain('broken')
  })

  it('should warn for too few internal links', () => {
    const links = [{ url: '/workout-generator', text: 'one link' }]
    const result = checkInternalLinkStructure(links, sitePages, '/blog/current-post', testSiteUrl)
    expect(result.score).toBe('warning')
    expect(result.message).toContain('few')
  })

  it('should suggest linking to unlinked important pages', () => {
    const links = [{ url: '/workout-generator', text: 'workout' }]
    const result = checkInternalLinkStructure(links, sitePages, '/blog/current-post', testSiteUrl)
    expect(result.suggestion).toBeDefined()
  })
})

// ============================================================================
// 8. Featured Snippet Opportunity Tests
// ============================================================================

describe('checkFeaturedSnippetOpportunity', () => {
  it('should detect list opportunity from "how to" content', () => {
    const content = `
## How to Create a Workout

First, you need to choose your exercises.
Then, set your time limits.
Finally, start your workout.
    `
    const result = checkFeaturedSnippetOpportunity(content, 'How to Create a Workout')
    expect(result.score).toBe('pass')
    expect(result.message).toContain('list')
  })

  it('should detect definition opportunity from "what is" content', () => {
    const content = `
## What is HYROX?

HYROX is a global fitness race that combines running with functional workout stations.
    `
    const result = checkFeaturedSnippetOpportunity(content, 'What is HYROX')
    expect(result.score).toBe('pass')
    expect(result.message).toContain('definition')
  })

  it('should detect table opportunity for comparison content', () => {
    const content = `
## AMRAP vs EMOM Workouts

| Feature | AMRAP | EMOM |
|---------|-------|------|
| Time | Continuous | Intervals |
| Rest | None | Built-in |
    `
    const result = checkFeaturedSnippetOpportunity(content, 'AMRAP vs EMOM')
    expect(result.score).toBe('pass')
    expect(result.message).toContain('table')
  })

  it('should suggest improvements when no snippet structure found', () => {
    const content = `
This is just regular paragraph content without any structured data or lists.
It talks about workouts but does not have clear snippet opportunities.
    `
    const result = checkFeaturedSnippetOpportunity(content, 'General Workout Tips')
    expect(result.score).toBe('warning')
    expect(result.suggestion).toBeDefined()
  })
})

describe('IV-105: robustness', () => {
  it('handles keywords containing regex metacharacters', () => {
    expect(() =>
      checkKeywordDensity('Try the c++ (beta) workout today.', ['c++ (beta)', '[x]'])
    ).not.toThrow()
  })

  it('does not report NaN when content has no sentence punctuation', () => {
    const result = checkSentenceLength('')
    expect(result.message).not.toMatch(/NaN/)
  })
})
