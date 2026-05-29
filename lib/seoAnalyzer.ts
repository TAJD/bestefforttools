/**
 * SEO Analyzer for Blog Posts
 *
 * A comprehensive SEO analysis toolkit that evaluates blog posts
 * against industry best practices and provides actionable feedback.
 */

import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import config from '../config'

// ============================================================================
// Types & Interfaces
// ============================================================================

export type SEOScore = 'pass' | 'warning' | 'fail'
export type SEOCategory =
  | 'meta'
  | 'content'
  | 'structure'
  | 'readability'
  | 'technical'
  | 'social'
  | 'schema'

export interface SEOCheckResult {
  name: string
  category: SEOCategory
  score: SEOScore
  message: string
  suggestion?: string
  value?: string | number
  target?: string | number
}

export interface SEOAnalysisReport {
  slug: string
  title: string
  overallScore: number
  grade: string
  passCount: number
  warningCount: number
  failCount: number
  checks: SEOCheckResult[]
  summary: string
}

export interface BlogPostData {
  slug: string
  title: string
  description: string
  date: string
  author: string
  category: string
  tags: string[]
  image?: string
  faqs?: Array<{ question: string; answer: string }>
  howTo?: {
    name: string
    description: string
    totalTime?: string
    steps: Array<{ name: string; text: string }>
  }
  content: string
}

// ============================================================================
// SEO Criteria Configuration
// ============================================================================

export const SEO_CRITERIA = {
  title: {
    minLength: 30,
    maxLength: 60,
    idealLength: 55,
  },
  description: {
    minLength: 120,
    maxLength: 160,
    idealLength: 155,
  },
  content: {
    minWordCount: 1000,
    idealWordCount: 1500,
    maxWordCount: 3000,
  },
  headings: {
    minH2Count: 3,
    maxH2Count: 10,
    idealH2Count: 5,
  },
  paragraphs: {
    maxSentences: 5,
    idealSentences: 3,
  },
  tags: {
    minCount: 3,
    maxCount: 8,
    idealCount: 5,
  },
  images: {
    minCount: 1,
    idealPerThousandWords: 1,
  },
  internalLinks: {
    minCount: 2,
    idealPerThousandWords: 3,
  },
  externalLinks: {
    minCount: 1,
    idealCount: 3,
  },
  readability: {
    maxSentenceLength: 25,
    idealSentenceLength: 15,
    maxParagraphLength: 150,
  },
} as const

// ============================================================================
// Utility Functions
// ============================================================================

function countWords(text: string): number {
  return text
    .replace(/[#*_`\[\]()]/g, '')
    .split(/\s+/)
    .filter((word) => word.length > 0).length
}

function extractHeadings(content: string): { level: number; text: string }[] {
  const headingRegex = /^(#{1,6})\s+(.+)$/gm
  const headings: { level: number; text: string }[] = []
  let match

  while ((match = headingRegex.exec(content)) !== null) {
    headings.push({
      level: match[1].length,
      text: match[2].trim(),
    })
  }

  return headings
}

function extractLinks(content: string): { text: string; url: string; isInternal: boolean }[] {
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g
  const links: { text: string; url: string; isInternal: boolean }[] = []
  let match

  while ((match = linkRegex.exec(content)) !== null) {
    // Skip markdown image syntax — the same regex matches `![alt](src)` because
    // the leading `!` falls outside the captured groups. Image src is validated
    // by the image-specific checks; treating it as a link produces false-positive
    // "broken internal link" warnings for route handlers like /blog/{slug}/opengraph-image.
    if (match.index > 0 && content[match.index - 1] === '!') continue
    const url = match[2]
    const isInternal =
      url.startsWith('/') || url.startsWith('#') || url.includes(new URL(config.appUrl).hostname)
    links.push({
      text: match[1],
      url,
      isInternal,
    })
  }

  return links
}

function extractImages(content: string): { alt: string; src: string }[] {
  const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g
  const images: { alt: string; src: string }[] = []
  let match

  while ((match = imageRegex.exec(content)) !== null) {
    images.push({
      alt: match[1],
      src: match[2],
    })
  }

  return images
}

function getSentences(text: string): string[] {
  return text
    .replace(/[#*_`\[\]()]/g, '')
    .split(/[.!?]+/)
    .filter((s) => s.trim().length > 0)
}

function getParagraphs(content: string): string[] {
  return content.split(/\n\n+/).filter((p) => {
    const trimmed = p.trim()
    return trimmed.length > 0 && !trimmed.startsWith('#')
  })
}

// ============================================================================
// SEO Check Functions
// ============================================================================

function checkTitleLength(title: string): SEOCheckResult {
  const length = title.length
  const { minLength, maxLength, idealLength } = SEO_CRITERIA.title

  if (length < minLength) {
    return {
      name: 'Title Length',
      category: 'meta',
      score: 'fail',
      message: `Title is too short (${length} chars)`,
      suggestion: `Expand to ${minLength}-${maxLength} characters. Ideal: ${idealLength} chars.`,
      value: length,
      target: `${minLength}-${maxLength}`,
    }
  }

  if (length > maxLength) {
    return {
      name: 'Title Length',
      category: 'meta',
      score: 'warning',
      message: `Title may be truncated in SERPs (${length} chars)`,
      suggestion: `Shorten to under ${maxLength} characters to avoid truncation.`,
      value: length,
      target: `${minLength}-${maxLength}`,
    }
  }

  return {
    name: 'Title Length',
    category: 'meta',
    score: 'pass',
    message: `Title length is optimal (${length} chars)`,
    value: length,
    target: `${minLength}-${maxLength}`,
  }
}

function checkDescriptionLength(description: string): SEOCheckResult {
  const length = description.length
  const { minLength, maxLength, idealLength } = SEO_CRITERIA.description

  if (length < minLength) {
    return {
      name: 'Meta Description Length',
      category: 'meta',
      score: 'fail',
      message: `Description is too short (${length} chars)`,
      suggestion: `Expand to ${minLength}-${maxLength} characters for better CTR. Ideal: ${idealLength} chars.`,
      value: length,
      target: `${minLength}-${maxLength}`,
    }
  }

  if (length > maxLength) {
    return {
      name: 'Meta Description Length',
      category: 'meta',
      score: 'warning',
      message: `Description may be truncated (${length} chars)`,
      suggestion: `Shorten to under ${maxLength} characters to avoid truncation.`,
      value: length,
      target: `${minLength}-${maxLength}`,
    }
  }

  return {
    name: 'Meta Description Length',
    category: 'meta',
    score: 'pass',
    message: `Meta description length is optimal (${length} chars)`,
    value: length,
    target: `${minLength}-${maxLength}`,
  }
}

function checkWordCount(content: string): SEOCheckResult {
  const wordCount = countWords(content)
  const { minWordCount, idealWordCount } = SEO_CRITERIA.content

  if (wordCount < minWordCount) {
    return {
      name: 'Content Length',
      category: 'content',
      score: 'fail',
      message: `Content is too short (${wordCount} words)`,
      suggestion: `Add more comprehensive content. Aim for ${idealWordCount}+ words for better rankings.`,
      value: wordCount,
      target: `${minWordCount}+`,
    }
  }

  if (wordCount < idealWordCount) {
    return {
      name: 'Content Length',
      category: 'content',
      score: 'warning',
      message: `Content could be more comprehensive (${wordCount} words)`,
      suggestion: `Consider expanding to ${idealWordCount}+ words for improved topical authority.`,
      value: wordCount,
      target: `${idealWordCount}+`,
    }
  }

  return {
    name: 'Content Length',
    category: 'content',
    score: 'pass',
    message: `Content length is excellent (${wordCount} words)`,
    value: wordCount,
    target: `${minWordCount}+`,
  }
}

function checkHeadingStructure(content: string): SEOCheckResult {
  const headings = extractHeadings(content)
  const h2Count = headings.filter((h) => h.level === 2).length
  const h1Count = headings.filter((h) => h.level === 1).length
  const { minH2Count } = SEO_CRITERIA.headings

  if (h1Count > 0) {
    return {
      name: 'Heading Structure',
      category: 'structure',
      score: 'warning',
      message: `Found ${h1Count} H1 heading(s) in content`,
      suggestion: `Use H2-H6 in content. The title serves as H1.`,
      value: h1Count,
      target: '0 H1s in content',
    }
  }

  if (h2Count < minH2Count) {
    return {
      name: 'Heading Structure',
      category: 'structure',
      score: 'fail',
      message: `Only ${h2Count} H2 headings found`,
      suggestion: `Add more H2 headings to break up content. Aim for ${minH2Count}+ H2s.`,
      value: h2Count,
      target: `${minH2Count}+`,
    }
  }

  return {
    name: 'Heading Structure',
    category: 'structure',
    score: 'pass',
    message: `Good heading structure (${h2Count} H2 headings)`,
    value: h2Count,
    target: `${minH2Count}+`,
  }
}

function checkInternalLinks(content: string): SEOCheckResult {
  const links = extractLinks(content)
  const internalLinks = links.filter((l) => l.isInternal)
  const { minCount } = SEO_CRITERIA.internalLinks

  if (internalLinks.length === 0) {
    return {
      name: 'Internal Links',
      category: 'technical',
      score: 'fail',
      message: 'No internal links found',
      suggestion: `Add at least ${minCount} internal links to other relevant content on your site.`,
      value: 0,
      target: `${minCount}+`,
    }
  }

  if (internalLinks.length < minCount) {
    return {
      name: 'Internal Links',
      category: 'technical',
      score: 'warning',
      message: `Only ${internalLinks.length} internal link(s) found`,
      suggestion: `Add more internal links (aim for ${minCount}+) to improve site navigation and SEO.`,
      value: internalLinks.length,
      target: `${minCount}+`,
    }
  }

  return {
    name: 'Internal Links',
    category: 'technical',
    score: 'pass',
    message: `Good internal linking (${internalLinks.length} links)`,
    value: internalLinks.length,
    target: `${minCount}+`,
  }
}

function checkExternalLinks(content: string): SEOCheckResult {
  const links = extractLinks(content)
  const externalLinks = links.filter((l) => !l.isInternal)
  const { minCount } = SEO_CRITERIA.externalLinks

  if (externalLinks.length === 0) {
    return {
      name: 'External Links',
      category: 'technical',
      score: 'warning',
      message: 'No external links found',
      suggestion: `Consider adding ${minCount}+ authoritative external links to support your content.`,
      value: 0,
      target: `${minCount}+`,
    }
  }

  return {
    name: 'External Links',
    category: 'technical',
    score: 'pass',
    message: `External linking present (${externalLinks.length} links)`,
    value: externalLinks.length,
    target: `${minCount}+`,
  }
}

function checkImages(content: string): SEOCheckResult {
  const images = extractImages(content)
  const wordCount = countWords(content)
  const { minCount, idealPerThousandWords } = SEO_CRITERIA.images

  // Also check for YouTube embeds as visual content
  const youtubeEmbeds = (content.match(/<YouTubeEmbed/g) || []).length
  const totalVisuals = images.length + youtubeEmbeds

  if (totalVisuals === 0) {
    return {
      name: 'Visual Content',
      category: 'content',
      score: 'fail',
      message: 'No images or videos found',
      suggestion: `Add at least ${minCount} image(s) or video to improve engagement and SEO.`,
      value: 0,
      target: `${minCount}+`,
    }
  }

  const idealCount = Math.max(minCount, Math.floor(wordCount / 1000) * idealPerThousandWords)

  if (totalVisuals < idealCount) {
    return {
      name: 'Visual Content',
      category: 'content',
      score: 'warning',
      message: `Limited visual content (${totalVisuals} images/videos)`,
      suggestion: `Consider adding more visuals (${idealCount} recommended for ${wordCount} words).`,
      value: totalVisuals,
      target: `${idealCount}`,
    }
  }

  return {
    name: 'Visual Content',
    category: 'content',
    score: 'pass',
    message: `Good visual content (${images.length} images, ${youtubeEmbeds} videos)`,
    value: totalVisuals,
    target: `${minCount}+`,
  }
}

function checkImageAltText(content: string): SEOCheckResult {
  const images = extractImages(content)

  if (images.length === 0) {
    return {
      name: 'Image Alt Text',
      category: 'technical',
      score: 'pass',
      message: 'No images to check',
    }
  }

  const missingAlt = images.filter((img) => !img.alt || img.alt.trim() === '')

  if (missingAlt.length > 0) {
    return {
      name: 'Image Alt Text',
      category: 'technical',
      score: 'fail',
      message: `${missingAlt.length} image(s) missing alt text`,
      suggestion: 'Add descriptive alt text to all images for accessibility and image SEO.',
      value: images.length - missingAlt.length,
      target: `${images.length}`,
    }
  }

  return {
    name: 'Image Alt Text',
    category: 'technical',
    score: 'pass',
    message: `All ${images.length} images have alt text`,
    value: images.length,
    target: `${images.length}`,
  }
}

function checkTags(tags: string[]): SEOCheckResult {
  const { minCount, maxCount } = SEO_CRITERIA.tags

  if (!tags || tags.length === 0) {
    return {
      name: 'Tags',
      category: 'meta',
      score: 'fail',
      message: 'No tags defined',
      suggestion: `Add ${minCount}-${maxCount} relevant tags for categorization and discoverability.`,
      value: 0,
      target: `${minCount}-${maxCount}`,
    }
  }

  if (tags.length < minCount) {
    return {
      name: 'Tags',
      category: 'meta',
      score: 'warning',
      message: `Only ${tags.length} tag(s) defined`,
      suggestion: `Add more relevant tags (${minCount}-${maxCount} recommended).`,
      value: tags.length,
      target: `${minCount}-${maxCount}`,
    }
  }

  if (tags.length > maxCount) {
    return {
      name: 'Tags',
      category: 'meta',
      score: 'warning',
      message: `Too many tags (${tags.length})`,
      suggestion: `Reduce to ${maxCount} most relevant tags to avoid dilution.`,
      value: tags.length,
      target: `${minCount}-${maxCount}`,
    }
  }

  return {
    name: 'Tags',
    category: 'meta',
    score: 'pass',
    message: `Good tag count (${tags.length} tags)`,
    value: tags.length,
    target: `${minCount}-${maxCount}`,
  }
}

function checkFeaturedImage(image?: string): SEOCheckResult {
  if (!image) {
    return {
      name: 'Featured Image',
      category: 'social',
      score: 'warning',
      message: 'No featured image defined',
      suggestion: 'Add a featured image for better social sharing and visual appeal.',
    }
  }

  return {
    name: 'Featured Image',
    category: 'social',
    score: 'pass',
    message: 'Featured image is defined',
    value: image,
  }
}

function checkDateFreshness(date: string): SEOCheckResult {
  const postDate = new Date(date)
  const now = new Date()
  const monthsOld = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60 * 24 * 30))

  if (monthsOld > 12) {
    return {
      name: 'Content Freshness',
      category: 'content',
      score: 'warning',
      message: `Content is ${monthsOld} months old`,
      suggestion: 'Consider updating with fresh information to maintain relevance.',
      value: monthsOld,
      target: '<12 months',
    }
  }

  return {
    name: 'Content Freshness',
    category: 'content',
    score: 'pass',
    message: `Content is fresh (${monthsOld} months old)`,
    value: monthsOld,
    target: '<12 months',
  }
}

function checkParagraphLength(content: string): SEOCheckResult {
  const paragraphs = getParagraphs(content)
  const { maxParagraphLength } = SEO_CRITERIA.readability

  const longParagraphs = paragraphs.filter((p) => {
    const wordCount = countWords(p)
    return wordCount > maxParagraphLength
  })

  if (longParagraphs.length > 0) {
    return {
      name: 'Paragraph Length',
      category: 'readability',
      score: 'warning',
      message: `${longParagraphs.length} paragraph(s) are too long`,
      suggestion: `Break up long paragraphs into smaller chunks (max ${maxParagraphLength} words) for better readability.`,
      value: longParagraphs.length,
      target: '0 long paragraphs',
    }
  }

  return {
    name: 'Paragraph Length',
    category: 'readability',
    score: 'pass',
    message: 'Paragraph lengths are appropriate',
  }
}

function checkSentenceLength(content: string): SEOCheckResult {
  const sentences = getSentences(content)
  const { maxSentenceLength } = SEO_CRITERIA.readability

  const longSentences = sentences.filter((s) => {
    const wordCount = countWords(s)
    return wordCount > maxSentenceLength
  })

  const percentage = Math.round((longSentences.length / sentences.length) * 100)

  if (percentage > 30) {
    return {
      name: 'Sentence Length',
      category: 'readability',
      score: 'warning',
      message: `${percentage}% of sentences are too long`,
      suggestion: `Shorten sentences (aim for <${maxSentenceLength} words) to improve readability.`,
      value: `${percentage}%`,
      target: '<30% long sentences',
    }
  }

  return {
    name: 'Sentence Length',
    category: 'readability',
    score: 'pass',
    message: `Good sentence variety (${percentage}% long sentences)`,
    value: `${percentage}%`,
    target: '<30% long sentences',
  }
}

function checkKeywordInTitle(title: string, slug: string, tags: string[]): SEOCheckResult {
  const titleLower = title.toLowerCase()
  const slugWords = slug.split('-')

  // Check if main topic from slug appears in title
  const topicInTitle = slugWords.some((word) => word.length > 3 && titleLower.includes(word))

  // Check if any tag appears in title
  const tagInTitle = tags.some((tag) => titleLower.includes(tag.toLowerCase().split(' ')[0]))

  if (!topicInTitle && !tagInTitle) {
    return {
      name: 'Keyword in Title',
      category: 'meta',
      score: 'warning',
      message: 'Primary keyword may not be in title',
      suggestion: 'Ensure your primary keyword appears in the title for better relevance signals.',
    }
  }

  return {
    name: 'Keyword in Title',
    category: 'meta',
    score: 'pass',
    message: 'Title contains relevant keywords',
  }
}

function checkKeywordInDescription(
  description: string,
  slug: string,
  tags: string[]
): SEOCheckResult {
  const descLower = description.toLowerCase()
  const slugWords = slug.split('-')

  const topicInDesc = slugWords.some((word) => word.length > 3 && descLower.includes(word))
  const tagInDesc = tags.some((tag) => descLower.includes(tag.toLowerCase().split(' ')[0]))

  if (!topicInDesc && !tagInDesc) {
    return {
      name: 'Keyword in Description',
      category: 'meta',
      score: 'warning',
      message: 'Primary keyword may not be in description',
      suggestion: 'Include your primary keyword in the meta description for better CTR.',
    }
  }

  return {
    name: 'Keyword in Description',
    category: 'meta',
    score: 'pass',
    message: 'Description contains relevant keywords',
  }
}

function checkSlugFormat(slug: string): SEOCheckResult {
  const idealMaxLength = 60
  const hasNumbers = /\d/.test(slug)
  const hasStopWords = /(^|-)(the|a|an|and|or|but|in|on|at|to|for|of|with)(-|$)/.test(slug)

  const issues: string[] = []

  if (slug.length > idealMaxLength) {
    issues.push(`too long (${slug.length} chars)`)
  }

  if (hasStopWords) {
    issues.push('contains stop words')
  }

  if (hasNumbers && !/\d{4}/.test(slug)) {
    // Allow years like 2024
    issues.push('contains numbers (unless year)')
  }

  if (issues.length > 0) {
    return {
      name: 'URL Slug',
      category: 'technical',
      score: 'warning',
      message: `URL slug issues: ${issues.join(', ')}`,
      suggestion: 'Keep URLs short, descriptive, and keyword-focused.',
      value: slug.length,
      target: `<${idealMaxLength} chars`,
    }
  }

  return {
    name: 'URL Slug',
    category: 'technical',
    score: 'pass',
    message: `URL slug is well-optimized (${slug.length} chars)`,
    value: slug.length,
    target: `<${idealMaxLength} chars`,
  }
}

function checkFirstParagraphKeyword(content: string, slug: string, tags: string[]): SEOCheckResult {
  const paragraphs = getParagraphs(content)
  if (paragraphs.length === 0) {
    return {
      name: 'Keyword in Intro',
      category: 'content',
      score: 'warning',
      message: 'No paragraphs found',
      suggestion: 'Add introductory content with your primary keyword.',
    }
  }

  const firstPara = paragraphs[0].toLowerCase()
  const slugWords = slug.split('-')
  const topicInIntro = slugWords.some((word) => word.length > 4 && firstPara.includes(word))
  const tagInIntro = tags.some((tag) => firstPara.includes(tag.toLowerCase().split(' ')[0]))

  if (!topicInIntro && !tagInIntro) {
    return {
      name: 'Keyword in Intro',
      category: 'content',
      score: 'warning',
      message: 'Primary keyword not found in first paragraph',
      suggestion: 'Include your primary keyword in the first paragraph for better relevance.',
    }
  }

  return {
    name: 'Keyword in Intro',
    category: 'content',
    score: 'pass',
    message: 'Primary keyword appears in introduction',
  }
}

// ============================================================================
// Metadata & Frontmatter Check Functions
// ============================================================================

function checkAuthorDefined(author: string): SEOCheckResult {
  if (!author || author.trim() === '') {
    return {
      name: 'Author Metadata',
      category: 'meta',
      score: 'fail',
      message: 'No author defined',
      suggestion: 'Add an author field for proper attribution and schema markup.',
    }
  }

  return {
    name: 'Author Metadata',
    category: 'meta',
    score: 'pass',
    message: `Author defined: ${author}`,
    value: author,
  }
}

function checkCategoryDefined(category: string): SEOCheckResult {
  if (!category || category.trim() === '') {
    return {
      name: 'Category Metadata',
      category: 'meta',
      score: 'fail',
      message: 'No category defined',
      suggestion: 'Add a category for content organization and breadcrumb navigation.',
    }
  }

  return {
    name: 'Category Metadata',
    category: 'meta',
    score: 'pass',
    message: `Category defined: ${category}`,
    value: category,
  }
}

function checkDateFormat(date: string): SEOCheckResult {
  if (!date) {
    return {
      name: 'Date Format',
      category: 'meta',
      score: 'fail',
      message: 'No publication date defined',
      suggestion: 'Add a date field in ISO 8601 format (YYYY-MM-DD) for proper schema markup.',
    }
  }

  // Check ISO 8601 format
  const isoRegex = /^\d{4}-\d{2}-\d{2}$/
  const parsed = new Date(date)

  if (!isoRegex.test(date)) {
    return {
      name: 'Date Format',
      category: 'meta',
      score: 'warning',
      message: `Date format may not be optimal: ${date}`,
      suggestion: 'Use ISO 8601 format (YYYY-MM-DD) for best compatibility with schema markup.',
      value: date,
    }
  }

  if (isNaN(parsed.getTime())) {
    return {
      name: 'Date Format',
      category: 'meta',
      score: 'fail',
      message: `Invalid date: ${date}`,
      suggestion: 'Provide a valid date in YYYY-MM-DD format.',
      value: date,
    }
  }

  // Check for future dates
  if (parsed > new Date()) {
    return {
      name: 'Date Format',
      category: 'meta',
      score: 'warning',
      message: 'Publication date is in the future',
      suggestion: 'Ensure the date reflects the actual publication date.',
      value: date,
    }
  }

  return {
    name: 'Date Format',
    category: 'meta',
    score: 'pass',
    message: `Valid ISO date: ${date}`,
    value: date,
  }
}

function checkOpenGraphReadiness(
  title: string,
  description: string,
  image?: string
): SEOCheckResult {
  const issues: string[] = []

  if (!title || title.length === 0) {
    issues.push('missing title')
  }

  if (!description || description.length === 0) {
    issues.push('missing description')
  }

  if (!image) {
    issues.push('missing OG image')
  }

  if (issues.length > 0) {
    return {
      name: 'OpenGraph Ready',
      category: 'social',
      score: issues.includes('missing OG image') ? 'warning' : 'fail',
      message: `OpenGraph incomplete: ${issues.join(', ')}`,
      suggestion: 'Ensure title, description, and image are set for optimal social sharing.',
    }
  }

  return {
    name: 'OpenGraph Ready',
    category: 'social',
    score: 'pass',
    message: 'All OpenGraph fields are populated',
  }
}

function checkTwitterCardReadiness(
  title: string,
  description: string,
  image?: string
): SEOCheckResult {
  // Twitter card requirements are similar to OG but with different limits
  const titleOk = title && title.length <= 70
  const descOk = description && description.length <= 200

  if (!titleOk || !descOk) {
    const issues: string[] = []
    if (!titleOk) issues.push('title >70 chars')
    if (!descOk) issues.push('description >200 chars')

    return {
      name: 'Twitter Card Ready',
      category: 'social',
      score: 'warning',
      message: `Twitter card may truncate: ${issues.join(', ')}`,
      suggestion: 'Keep title under 70 chars and description under 200 chars for Twitter.',
    }
  }

  if (!image) {
    return {
      name: 'Twitter Card Ready',
      category: 'social',
      score: 'warning',
      message: 'No image for Twitter card',
      suggestion: 'Add a featured image for summary_large_image Twitter cards.',
    }
  }

  return {
    name: 'Twitter Card Ready',
    category: 'social',
    score: 'pass',
    message: 'Twitter card metadata is optimal',
  }
}

// ============================================================================
// Technical SEO Check Functions
// ============================================================================

function checkCanonicalUrlFormat(slug: string): SEOCheckResult {
  const expectedUrl = `${config.appUrl}/blog/${slug}`

  // Check for problematic characters in slug
  const hasUppercase = /[A-Z]/.test(slug)
  const hasSpecialChars = /[^a-z0-9-]/.test(slug)
  const hasDoubleHyphens = /--/.test(slug)
  const startsOrEndsWithHyphen = /^-|-$/.test(slug)

  const issues: string[] = []
  if (hasUppercase) issues.push('contains uppercase')
  if (hasSpecialChars) issues.push('contains special characters')
  if (hasDoubleHyphens) issues.push('has double hyphens')
  if (startsOrEndsWithHyphen) issues.push('starts/ends with hyphen')

  if (issues.length > 0) {
    return {
      name: 'Canonical URL',
      category: 'technical',
      score: 'warning',
      message: `URL issues: ${issues.join(', ')}`,
      suggestion: 'Use lowercase letters, numbers, and single hyphens only.',
      value: expectedUrl,
    }
  }

  return {
    name: 'Canonical URL',
    category: 'technical',
    score: 'pass',
    message: 'Canonical URL format is correct',
    value: expectedUrl,
  }
}

function checkSitemapInclusion(): SEOCheckResult {
  // Check if sitemap.ts exists and would include this post
  const sitemapPath = path.join(process.cwd(), 'app', 'sitemap.ts')
  const hasSitemap = fs.existsSync(sitemapPath)

  if (!hasSitemap) {
    return {
      name: 'Sitemap',
      category: 'technical',
      score: 'warning',
      message: 'No sitemap.ts found',
      suggestion: 'Create app/sitemap.ts to help search engines discover your content.',
    }
  }

  // Read sitemap to check if blog posts are included
  const sitemapContent = fs.readFileSync(sitemapPath, 'utf-8')
  const includesBlog = sitemapContent.includes('/blog') || sitemapContent.includes('blog')

  if (!includesBlog) {
    return {
      name: 'Sitemap',
      category: 'technical',
      score: 'warning',
      message: 'Blog posts may not be in sitemap',
      suggestion: 'Ensure sitemap.ts dynamically includes all blog posts.',
    }
  }

  return {
    name: 'Sitemap',
    category: 'technical',
    score: 'pass',
    message: 'Sitemap includes blog content',
  }
}

function checkRobotsTxt(): SEOCheckResult {
  const robotsPath = path.join(process.cwd(), 'app', 'robots.ts')
  const publicRobotsPath = path.join(process.cwd(), 'public', 'robots.txt')

  const hasRobots = fs.existsSync(robotsPath) || fs.existsSync(publicRobotsPath)

  if (!hasRobots) {
    return {
      name: 'Robots.txt',
      category: 'technical',
      score: 'warning',
      message: 'No robots.txt configuration found',
      suggestion: 'Create app/robots.ts or public/robots.txt to control crawler behavior.',
    }
  }

  // Check if blog is blocked
  const robotsContent = fs.existsSync(robotsPath)
    ? fs.readFileSync(robotsPath, 'utf-8')
    : fs.readFileSync(publicRobotsPath, 'utf-8')

  if (robotsContent.includes('Disallow: /blog')) {
    return {
      name: 'Robots.txt',
      category: 'technical',
      score: 'fail',
      message: 'Blog is blocked in robots.txt',
      suggestion: 'Remove "Disallow: /blog" to allow indexing.',
    }
  }

  return {
    name: 'Robots.txt',
    category: 'technical',
    score: 'pass',
    message: 'Robots.txt allows blog indexing',
  }
}

function checkBrokenInternalLinks(content: string): SEOCheckResult {
  const links = extractLinks(content)
  const internalLinks = links.filter((l) => l.isInternal && l.url.startsWith('/'))

  if (internalLinks.length === 0) {
    return {
      name: 'Internal Link Validity',
      category: 'technical',
      score: 'pass',
      message: 'No internal links to validate',
    }
  }

  const brokenLinks: string[] = []

  for (const link of internalLinks) {
    // Skip anchor links
    if (link.url.startsWith('#')) continue

    // Check if the linked page exists
    const urlPath = link.url.split('#')[0].split('?')[0]
    const possiblePaths = [
      path.join(process.cwd(), 'app', urlPath, 'page.tsx'),
      path.join(process.cwd(), 'app', urlPath, 'page.ts'),
      path.join(process.cwd(), 'app', `${urlPath}.tsx`),
      path.join(process.cwd(), 'content', `${urlPath}.mdx`),
      path.join(process.cwd(), 'content', `${urlPath}.md`),
    ]

    // For dynamic routes like /blog/[slug], check content folder
    if (urlPath.startsWith('/blog/') && urlPath !== '/blog') {
      const blogSlug = urlPath.replace('/blog/', '')
      possiblePaths.push(
        path.join(process.cwd(), 'content', 'blog', `${blogSlug}.mdx`),
        path.join(process.cwd(), 'content', 'blog', `${blogSlug}.md`)
      )
    }

    const exists = possiblePaths.some((p) => fs.existsSync(p))

    // Also check for app router dynamic routes
    if (!exists && urlPath.startsWith('/blog/')) {
      const dynamicRoute = path.join(process.cwd(), 'app', 'blog', '[slug]', 'page.tsx')
      if (fs.existsSync(dynamicRoute)) {
        // Dynamic route exists, check if content exists
        const blogSlug = urlPath.replace('/blog/', '')
        const contentExists =
          fs.existsSync(path.join(process.cwd(), 'content', 'blog', `${blogSlug}.mdx`)) ||
          fs.existsSync(path.join(process.cwd(), 'content', 'blog', `${blogSlug}.md`))
        if (!contentExists) {
          brokenLinks.push(link.url)
        }
      } else {
        brokenLinks.push(link.url)
      }
    } else if (!exists) {
      // For non-blog links, check common app routes
      const commonRoutes = [
        '/workout-generator',
        '/hyrox-workout-generator',
        '/deckofcards',
        '/core-activation',
        '/about',
        '/feedback',
        '/timer',
      ]
      if (!commonRoutes.some((route) => urlPath.startsWith(route) || urlPath === route)) {
        brokenLinks.push(link.url)
      }
    }
  }

  if (brokenLinks.length > 0) {
    return {
      name: 'Internal Link Validity',
      category: 'technical',
      score: 'warning',
      message: `${brokenLinks.length} potentially broken link(s)`,
      suggestion: `Check these links: ${brokenLinks.slice(0, 3).join(', ')}${brokenLinks.length > 3 ? '...' : ''}`,
      value: brokenLinks.length,
    }
  }

  return {
    name: 'Internal Link Validity',
    category: 'technical',
    score: 'pass',
    message: `All ${internalLinks.length} internal links appear valid`,
    value: internalLinks.length,
  }
}

// ============================================================================
// Schema/Structured Data Check Functions
// ============================================================================

interface CheckBlogPostingSchemaOptions {
  title: string
  description: string
  date: string
  author: string
  category: string
  tags: string[]
  image?: string
}

function checkBlogPostingSchema(opts: CheckBlogPostingSchemaOptions): SEOCheckResult {
  const { title, description, date, author, category, tags, image } = opts
  const missingFields: string[] = []

  if (!title) missingFields.push('headline')
  if (!description) missingFields.push('description')
  if (!date) missingFields.push('datePublished')
  if (!author) missingFields.push('author')

  // These are optional but recommended
  const recommendations: string[] = []
  if (!image) recommendations.push('image')
  if (!category) recommendations.push('articleSection')
  if (!tags || tags.length === 0) recommendations.push('keywords')

  if (missingFields.length > 0) {
    return {
      name: 'BlogPosting Schema',
      category: 'schema',
      score: 'fail',
      message: `Missing required fields: ${missingFields.join(', ')}`,
      suggestion: 'Add these fields to enable proper BlogPosting schema generation.',
    }
  }

  if (recommendations.length > 0) {
    return {
      name: 'BlogPosting Schema',
      category: 'schema',
      score: 'warning',
      message: `Schema could be enhanced with: ${recommendations.join(', ')}`,
      suggestion: 'Add these optional fields for richer schema markup.',
    }
  }

  return {
    name: 'BlogPosting Schema',
    category: 'schema',
    score: 'pass',
    message: 'All BlogPosting schema fields available',
  }
}

function checkBreadcrumbSchema(category: string): SEOCheckResult {
  // Check if breadcrumb component exists
  const breadcrumbPath = path.join(process.cwd(), 'components', 'Breadcrumbs.tsx')
  const hasBreadcrumbs = fs.existsSync(breadcrumbPath)

  if (!hasBreadcrumbs) {
    return {
      name: 'Breadcrumb Schema',
      category: 'schema',
      score: 'warning',
      message: 'No Breadcrumbs component found',
      suggestion: 'Add breadcrumb navigation for better UX and schema markup.',
    }
  }

  if (!category) {
    return {
      name: 'Breadcrumb Schema',
      category: 'schema',
      score: 'warning',
      message: 'No category for breadcrumb hierarchy',
      suggestion: 'Add a category to enable proper breadcrumb navigation.',
    }
  }

  return {
    name: 'Breadcrumb Schema',
    category: 'schema',
    score: 'pass',
    message: 'Breadcrumb data available: Home → Blog → Category → Post',
  }
}

function checkFAQSchema(content: string, faqs?: BlogPostData['faqs']): SEOCheckResult {
  // Schema is wired via FAQPage JSON-LD when frontmatter `faqs` is set; clear
  // the opportunity warning so the catalog stops nagging on already-shipped posts.
  if (faqs && faqs.length > 0) {
    return {
      name: 'FAQ Schema Opportunity',
      category: 'schema',
      score: 'pass',
      message: `FAQPage schema present (${faqs.length} Q&A)`,
    }
  }

  // Check for FAQ-like patterns in content
  const faqPatterns = [
    /##\s*(what|how|why|when|where|who|can|does|is|are|should|will)/gi,
    /\*\*Q:\*\*/gi,
    /###\s*FAQ/gi,
    /##\s*Frequently Asked/gi,
  ]

  const hasFAQContent = faqPatterns.some((pattern) => pattern.test(content))

  if (hasFAQContent) {
    return {
      name: 'FAQ Schema Opportunity',
      category: 'schema',
      score: 'warning',
      message: 'Content has FAQ-like structure',
      suggestion: 'Consider adding FAQPage schema markup for potential rich results.',
    }
  }

  return {
    name: 'FAQ Schema Opportunity',
    category: 'schema',
    score: 'pass',
    message: 'No FAQ schema opportunity detected',
  }
}

function checkHowToSchema(content: string, howTo?: BlogPostData['howTo']): SEOCheckResult {
  // Schema is wired via HowTo JSON-LD when frontmatter `howTo` is set.
  if (howTo && howTo.steps && howTo.steps.length > 0) {
    return {
      name: 'HowTo Schema Opportunity',
      category: 'schema',
      score: 'pass',
      message: `HowTo schema present (${howTo.steps.length} steps)`,
    }
  }

  // Check for step-by-step or how-to patterns
  const howToPatterns = [
    /##\s*step\s*\d/gi,
    /###\s*step\s*\d/gi,
    /\d+\.\s*(first|then|next|finally|start|begin)/gi,
    /##\s*how to/gi,
  ]

  const hasHowToContent = howToPatterns.some((pattern) => pattern.test(content))

  // Check for numbered lists that might be steps
  const numberedLists = content.match(/^\d+\.\s+.+$/gm) || []
  const hasSignificantList = numberedLists.length >= 3

  if (hasHowToContent || hasSignificantList) {
    return {
      name: 'HowTo Schema Opportunity',
      category: 'schema',
      score: 'warning',
      message: 'Content has step-by-step structure',
      suggestion: 'Consider adding HowTo schema markup for potential rich results.',
    }
  }

  return {
    name: 'HowTo Schema Opportunity',
    category: 'schema',
    score: 'pass',
    message: 'No HowTo schema opportunity detected',
  }
}

// ============================================================================
// Enhanced SEO Checks (v2)
// ============================================================================

/**
 * 1. Heading Hierarchy Validation
 * Ensures headings follow proper H2 > H3 > H4 nesting without skipping levels
 */
export function checkHeadingHierarchy(content: string): SEOCheckResult {
  const headings = extractHeadings(content)

  if (headings.length === 0) {
    return {
      name: 'Heading Hierarchy',
      category: 'structure',
      score: 'warning',
      message: 'No headings found in content',
      suggestion: 'Add H2 and H3 headings to structure your content.',
    }
  }

  // Filter out H1s (should be handled by page title)
  const contentHeadings = headings.filter((h) => h.level >= 2)

  if (contentHeadings.length === 0) {
    return {
      name: 'Heading Hierarchy',
      category: 'structure',
      score: 'warning',
      message: 'No H2-H6 headings found in content',
      suggestion: 'Add H2 headings to structure your content sections.',
    }
  }

  // Check if first heading is not H2
  if (contentHeadings[0].level > 2) {
    return {
      name: 'Heading Hierarchy',
      category: 'structure',
      score: 'warning',
      message: `Content starts with H${contentHeadings[0].level} instead of H2`,
      suggestion: 'Start content sections with H2 headings.',
      value: `H${contentHeadings[0].level}`,
      target: 'H2',
    }
  }

  // Check for skipped levels
  let previousLevel = 1 // Start from H1 (the page title)
  for (const heading of contentHeadings) {
    if (heading.level > previousLevel + 1) {
      return {
        name: 'Heading Hierarchy',
        category: 'structure',
        score: 'fail',
        message: `Heading level skipped: H${previousLevel} to H${heading.level}`,
        suggestion: `Don't skip heading levels. Use H${previousLevel + 1} before H${heading.level}.`,
        value: `"${heading.text}"`,
      }
    }
    previousLevel = heading.level
  }

  return {
    name: 'Heading Hierarchy',
    category: 'structure',
    score: 'pass',
    message: 'Heading hierarchy is properly structured',
    value: `${contentHeadings.length} headings`,
  }
}

/**
 * 2. Content Freshness Check
 * Evaluates if content is still fresh based on publication date
 */
export function checkContentFreshness(dateString: string): SEOCheckResult {
  const publishDate = new Date(dateString)

  if (isNaN(publishDate.getTime())) {
    return {
      name: 'Content Freshness',
      category: 'content',
      score: 'warning',
      message: 'Invalid date format',
      suggestion: 'Use ISO date format (YYYY-MM-DD).',
    }
  }

  const now = new Date()
  const monthsOld = Math.floor((now.getTime() - publishDate.getTime()) / (1000 * 60 * 60 * 24 * 30))

  if (monthsOld <= 6) {
    return {
      name: 'Content Freshness',
      category: 'content',
      score: 'pass',
      message: `Content is ${monthsOld} months old - fresh`,
      value: `${monthsOld} months`,
    }
  }

  if (monthsOld <= 12) {
    return {
      name: 'Content Freshness',
      category: 'content',
      score: 'warning',
      message: `Content is ${monthsOld} months old - consider updating`,
      suggestion: 'Review and update content to keep it relevant.',
      value: `${monthsOld} months`,
      target: '< 6 months',
    }
  }

  return {
    name: 'Content Freshness',
    category: 'content',
    score: 'fail',
    message: `Content is ${monthsOld} months old - stale`,
    suggestion: 'Content over 12 months old should be reviewed and refreshed.',
    value: `${monthsOld} months`,
    target: '< 12 months',
  }
}

/**
 * 3. Duplicate Content Detection
 * Checks if title or description matches other posts
 */
export function checkDuplicateContent(
  currentSlug: string,
  title: string,
  description: string,
  allPosts: Array<{ slug: string; title: string; description: string }>
): SEOCheckResult {
  const otherPosts = allPosts.filter((p) => p.slug !== currentSlug)

  // Check for exact title match
  const duplicateTitle = otherPosts.find((p) => p.title.toLowerCase() === title.toLowerCase())
  if (duplicateTitle) {
    return {
      name: 'Duplicate Content',
      category: 'content',
      score: 'fail',
      message: `Duplicate title found in "${duplicateTitle.slug}"`,
      suggestion: 'Each post should have a unique title.',
      value: title,
    }
  }

  // Check for exact description match
  const duplicateDesc = otherPosts.find(
    (p) => p.description.toLowerCase() === description.toLowerCase()
  )
  if (duplicateDesc) {
    return {
      name: 'Duplicate Content',
      category: 'content',
      score: 'fail',
      message: `Duplicate description found in "${duplicateDesc.slug}"`,
      suggestion: 'Each post should have a unique description.',
      value: description,
    }
  }

  // Check for similar titles (> 80% similarity)
  for (const post of otherPosts) {
    const similarity = calculateSimilarity(title.toLowerCase(), post.title.toLowerCase())
    if (similarity > 0.8) {
      return {
        name: 'Duplicate Content',
        category: 'content',
        score: 'warning',
        message: `Title very similar to "${post.slug}" (${Math.round(similarity * 100)}% match)`,
        suggestion: 'Consider making titles more distinct.',
        value: `${Math.round(similarity * 100)}%`,
        target: '< 80%',
      }
    }
  }

  return {
    name: 'Duplicate Content',
    category: 'content',
    score: 'pass',
    message: 'Title and description are unique',
  }
}

/**
 * Calculate string similarity using Levenshtein distance
 */
function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2
  const shorter = str1.length > str2.length ? str2 : str1

  if (longer.length === 0) return 1.0

  const editDistance = levenshteinDistance(longer, shorter)
  return (longer.length - editDistance) / longer.length
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = []

  for (let i = 0; i <= str1.length; i++) {
    matrix[i] = [i]
  }
  for (let j = 0; j <= str2.length; j++) {
    matrix[0][j] = j
  }

  for (let i = 1; i <= str1.length; i++) {
    for (let j = 1; j <= str2.length; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      )
    }
  }

  return matrix[str1.length][str2.length]
}

/**
 * 4. Keyword Density Analysis
 * Checks if target keywords appear at optimal frequency (1-3%)
 */
export function checkKeywordDensity(content: string, keywords: string[]): SEOCheckResult {
  const plainText = content
    .replace(/[#*_`\[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase()

  const wordCount = plainText.split(/\s+/).filter((w) => w.length > 0).length

  if (wordCount === 0) {
    return {
      name: 'Keyword Density',
      category: 'content',
      score: 'warning',
      message: 'No content to analyze',
    }
  }

  let totalKeywordOccurrences = 0
  const keywordCounts: Record<string, number> = {}

  for (const keyword of keywords) {
    const regex = new RegExp(keyword.toLowerCase(), 'gi')
    const matches = plainText.match(regex) || []
    keywordCounts[keyword] = matches.length
    totalKeywordOccurrences += matches.length * keyword.split(/\s+/).length
  }

  const density = (totalKeywordOccurrences / wordCount) * 100

  if (density < 0.5) {
    return {
      name: 'Keyword Density',
      category: 'content',
      score: 'warning',
      message: `Keyword density is low (${density.toFixed(1)}%)`,
      suggestion: 'Include target keywords more naturally in your content.',
      value: `${density.toFixed(1)}%`,
      target: '1-3%',
    }
  }

  if (density > 4) {
    return {
      name: 'Keyword Density',
      category: 'content',
      score: 'warning',
      message: `Keyword density is high (${density.toFixed(1)}%) - potential stuffing`,
      suggestion: 'Reduce keyword repetition to avoid over-optimization.',
      value: `${density.toFixed(1)}%`,
      target: '1-3%',
    }
  }

  return {
    name: 'Keyword Density',
    category: 'content',
    score: 'pass',
    message: `Keyword density is optimal (${density.toFixed(1)}%)`,
    value: `${density.toFixed(1)}%`,
    target: '1-3%',
  }
}

/**
 * 5. Structured Data Validation
 * Validates JSON-LD schema against required fields
 */
export function checkStructuredDataValidation(
  schema: Record<string, unknown> | null,
  expectedType: string
): SEOCheckResult {
  if (!schema) {
    return {
      name: 'Structured Data Validation',
      category: 'schema',
      score: 'fail',
      message: 'No structured data found',
      suggestion: `Add ${expectedType} JSON-LD schema to the page.`,
    }
  }

  const schemaRequirements: Record<string, { required: string[]; recommended: string[] }> = {
    BlogPosting: {
      required: ['@type', 'headline', 'author', 'datePublished'],
      recommended: ['description', 'image', 'dateModified', 'publisher'],
    },
    SoftwareApplication: {
      required: ['@type', 'name', 'applicationCategory'],
      recommended: ['operatingSystem', 'offers', 'aggregateRating'],
    },
    Organization: {
      required: ['@type', 'name', 'url'],
      recommended: ['logo', 'description', 'sameAs'],
    },
    FAQPage: {
      required: ['@type', 'mainEntity'],
      recommended: [],
    },
    HowTo: {
      required: ['@type', 'name', 'step'],
      recommended: ['description', 'totalTime', 'image'],
    },
  }

  const requirements = schemaRequirements[expectedType]
  if (!requirements) {
    return {
      name: 'Structured Data Validation',
      category: 'schema',
      score: 'pass',
      message: `Schema type ${expectedType} validated (no specific rules)`,
    }
  }

  // Check required fields
  const missingRequired = requirements.required.filter((field) => {
    if (field === '@type') return schema['@type'] !== expectedType
    return !schema[field]
  })

  if (missingRequired.length > 0) {
    return {
      name: 'Structured Data Validation',
      category: 'schema',
      score: 'fail',
      message: `${expectedType} schema missing required fields: ${missingRequired.join(', ')}`,
      suggestion: `Add the missing fields to your ${expectedType} schema.`,
      value: missingRequired.join(', '),
    }
  }

  // Check recommended fields
  const missingRecommended = requirements.recommended.filter((field) => !schema[field])

  if (missingRecommended.length > 0) {
    return {
      name: 'Structured Data Validation',
      category: 'schema',
      score: 'warning',
      message: `${expectedType} schema missing recommended fields: ${missingRecommended.join(', ')}`,
      suggestion: `Consider adding ${missingRecommended.join(', ')} for better rich results.`,
      value: `${requirements.required.length}/${requirements.required.length} required`,
    }
  }

  return {
    name: 'Structured Data Validation',
    category: 'schema',
    score: 'pass',
    message: `${expectedType} schema is complete with all required and recommended fields`,
    value: 'All fields present',
  }
}

/**
 * 6. Image Optimization Checks
 * Analyzes images for alt text, file size, and format
 */
export function checkImageOptimization(
  images: Array<{ src: string; alt: string; size?: number }>
): SEOCheckResult {
  if (images.length === 0) {
    return {
      name: 'Image Optimization',
      category: 'content',
      score: 'pass',
      message: 'No images to analyze',
    }
  }

  const issues: string[] = []
  const suggestions: string[] = []

  // Check for missing alt text
  const missingAlt = images.filter((img) => !img.alt || img.alt.trim() === '')
  if (missingAlt.length > 0) {
    issues.push(`${missingAlt.length} image(s) missing alt text`)
  }

  // Check for large images (> 500KB)
  const largeImages = images.filter((img) => img.size && img.size > 500000)
  if (largeImages.length > 0) {
    issues.push(`${largeImages.length} image(s) are large (>500KB)`)
    suggestions.push('Compress large images to improve page load speed.')
  }

  // Check for non-WebP images
  const nonWebP = images.filter((img) => {
    const ext = img.src.split('.').pop()?.toLowerCase()
    return ext && !['webp', 'avif', 'svg'].includes(ext)
  })
  if (nonWebP.length > 0) {
    suggestions.push(
      `Consider converting ${nonWebP.length} image(s) to WebP format for better compression.`
    )
  }

  if (issues.length > 0) {
    return {
      name: 'Image Optimization',
      category: 'content',
      score: 'warning',
      message: issues.join('; '),
      suggestion: suggestions.join(' '),
      value: `${images.length} images analyzed`,
    }
  }

  return {
    name: 'Image Optimization',
    category: 'content',
    score: 'pass',
    message: `All ${images.length} image(s) are optimized`,
    suggestion: suggestions.length > 0 ? suggestions.join(' ') : undefined,
    value: `${images.length} images`,
  }
}

/**
 * 7. Internal Link Structure Analysis
 * Evaluates internal linking and identifies broken links
 */
export function checkInternalLinkStructure(
  links: Array<{ url: string; text: string }>,
  sitePages: string[],
  currentPage: string,
  siteUrl: string = config.appUrl
): SEOCheckResult {
  const siteHostname = new URL(siteUrl).hostname
  const internalLinks = links.filter(
    (link) => link.url.startsWith('/') || link.url.includes(siteHostname)
  )

  if (internalLinks.length < 2) {
    return {
      name: 'Internal Link Structure',
      category: 'structure',
      score: 'warning',
      message: `Only ${internalLinks.length} internal link(s) - too few`,
      suggestion: 'Add more internal links to related content (aim for 3-5).',
      value: internalLinks.length,
      target: '3-5 links',
    }
  }

  // Check for broken internal links
  const brokenLinks = internalLinks.filter((link) => {
    const linkPath = link.url.replace(siteUrl, '')
    return !sitePages.includes(linkPath) && linkPath !== currentPage
  })

  if (brokenLinks.length > 0) {
    return {
      name: 'Internal Link Structure',
      category: 'structure',
      score: 'warning',
      message: `${brokenLinks.length} potentially broken internal link(s)`,
      suggestion: `Check these links: ${brokenLinks.map((l) => l.url).join(', ')}`,
      value: brokenLinks.length,
    }
  }

  // Suggest linking to important pages not yet linked
  const linkedPaths = new Set(internalLinks.map((l) => l.url.replace(siteUrl, '')))
  const importantPages = [
    '/workout-generator',
    '/hyrox-workout-generator',
    '/deckofcards',
    '/core-activation',
  ]
  const unlinkedImportant = importantPages.filter((p) => !linkedPaths.has(p) && p !== currentPage)

  return {
    name: 'Internal Link Structure',
    category: 'structure',
    score: 'pass',
    message: `${internalLinks.length} internal links found`,
    suggestion:
      unlinkedImportant.length > 0
        ? `Consider linking to: ${unlinkedImportant.join(', ')}`
        : undefined,
    value: internalLinks.length,
  }
}

/**
 * 8. Featured Snippet Opportunity Detection
 * Identifies opportunities for list, definition, or table snippets
 */
export function checkFeaturedSnippetOpportunity(content: string, title: string): SEOCheckResult {
  const opportunities: string[] = []

  // Check for "how to" content (list snippet opportunity)
  const howToPattern = /\b(how to|steps to|guide to)\b/i
  const hasHowTo = howToPattern.test(title) || howToPattern.test(content)

  // Check for numbered/bulleted lists
  const numberedLists = content.match(/^\d+\.\s+.+$/gm) || []
  const bulletLists = content.match(/^[-*]\s+.+$/gm) || []
  const hasLists = numberedLists.length >= 3 || bulletLists.length >= 3

  if (hasHowTo && hasLists) {
    opportunities.push('list snippet (how-to with steps)')
  } else if (hasHowTo) {
    opportunities.push('list snippet opportunity - add numbered steps')
  }

  // Check for "what is" content (definition snippet opportunity)
  const whatIsPattern = /\b(what is|what are|definition of)\b/i
  const hasDefinition = whatIsPattern.test(title) || whatIsPattern.test(content)

  // Check for concise definitions (40-60 word paragraphs after "what is")
  if (hasDefinition) {
    opportunities.push('definition snippet')
  }

  // Check for comparison content (table snippet opportunity)
  const comparisonPattern = /\b(vs\.?|versus|compared to|comparison)\b/i
  const hasComparison = comparisonPattern.test(title) || comparisonPattern.test(content)
  const hasTable = /\|.+\|.+\|/m.test(content)

  if (hasComparison && hasTable) {
    opportunities.push('table snippet (comparison table found)')
  } else if (hasComparison) {
    opportunities.push('table snippet opportunity - add comparison table')
  }

  if (opportunities.length > 0) {
    return {
      name: 'Featured Snippet Opportunity',
      category: 'content',
      score: 'pass',
      message: `Detected: ${opportunities.join(', ')}`,
      value: opportunities.length,
    }
  }

  return {
    name: 'Featured Snippet Opportunity',
    category: 'content',
    score: 'warning',
    message: 'No clear featured snippet structure found',
    suggestion:
      'Add structured content like numbered lists, definitions, or comparison tables to target featured snippets.',
  }
}

// ============================================================================
// Main Analysis Function
// ============================================================================

export interface SEOScoreSummary {
  passCount: number
  warningCount: number
  failCount: number
  overallScore: number
  grade: string
}

/**
 * Reduce a list of SEO check results to counts, a weighted 0–100 score, and a
 * letter grade. Weighted scoring: pass=100, warning=50, fail=0. Accepts any
 * object exposing a `score` field so both the local-blog analyzer and the
 * live-site analyzer (which carry slightly different category unions) can share
 * the computation.
 */
export function scoreChecks(checks: ReadonlyArray<{ score: SEOScore }>): SEOScoreSummary {
  const passCount = checks.filter((c) => c.score === 'pass').length
  const warningCount = checks.filter((c) => c.score === 'warning').length
  const failCount = checks.filter((c) => c.score === 'fail').length

  // Weighted scoring: pass=100, warning=50, fail=0
  const totalScore = passCount * 100 + warningCount * 50
  const maxScore = checks.length * 100
  const overallScore = Math.round((totalScore / maxScore) * 100)

  // Grade calculation
  let grade: string
  if (overallScore >= 90) grade = 'A'
  else if (overallScore >= 80) grade = 'B'
  else if (overallScore >= 70) grade = 'C'
  else if (overallScore >= 60) grade = 'D'
  else grade = 'F'

  return { passCount, warningCount, failCount, overallScore, grade }
}

export function analyzeBlogPost(post: BlogPostData): SEOAnalysisReport {
  const checks: SEOCheckResult[] = [
    // Meta checks
    checkTitleLength(post.title),
    checkDescriptionLength(post.description),
    checkKeywordInTitle(post.title, post.slug, post.tags),
    checkKeywordInDescription(post.description, post.slug, post.tags),
    checkTags(post.tags),
    checkAuthorDefined(post.author),
    checkCategoryDefined(post.category),
    checkDateFormat(post.date),

    // Content checks
    checkWordCount(post.content),
    checkDateFreshness(post.date),
    checkImages(post.content),
    checkFirstParagraphKeyword(post.content, post.slug, post.tags),

    // Structure checks
    checkHeadingStructure(post.content),
    checkHeadingHierarchy(post.content),

    // Technical checks
    checkInternalLinks(post.content),
    checkExternalLinks(post.content),
    checkImageAltText(post.content),
    checkSlugFormat(post.slug),
    checkCanonicalUrlFormat(post.slug),
    checkSitemapInclusion(),
    checkRobotsTxt(),
    checkBrokenInternalLinks(post.content),
    checkDuplicateContent(post.slug, post.title, post.description, getAllPostsMetadata()),

    // Social checks
    checkFeaturedImage(post.image),
    checkOpenGraphReadiness(post.title, post.description, post.image),
    checkTwitterCardReadiness(post.title, post.description, post.image),

    // Schema/Structured Data checks
    checkBlogPostingSchema({
      title: post.title,
      description: post.description,
      date: post.date,
      author: post.author,
      category: post.category,
      tags: post.tags,
      image: post.image,
    }),
    checkBreadcrumbSchema(post.category),
    checkFAQSchema(post.content, post.faqs),
    checkHowToSchema(post.content, post.howTo),

    // Readability checks
    checkParagraphLength(post.content),
    checkSentenceLength(post.content),
  ]

  const { passCount, warningCount, failCount, overallScore, grade } = scoreChecks(checks)

  // Generate summary
  let summary: string
  if (overallScore >= 90) {
    summary = 'Excellent SEO! This post is well-optimized for search engines.'
  } else if (overallScore >= 80) {
    summary = 'Good SEO with minor improvements possible.'
  } else if (overallScore >= 70) {
    summary = 'Decent SEO but several areas need attention.'
  } else if (overallScore >= 60) {
    summary = 'SEO needs significant improvement before publishing.'
  } else {
    summary = 'Critical SEO issues detected. Major revisions recommended.'
  }

  return {
    slug: post.slug,
    title: post.title,
    overallScore,
    grade,
    passCount,
    warningCount,
    failCount,
    checks,
    summary,
  }
}

// ============================================================================
// File System Integration
// ============================================================================

export function loadBlogPost(slug: string): BlogPostData | null {
  const contentDir = path.join(process.cwd(), 'content', 'blog')
  const mdxPath = path.join(contentDir, `${slug}.mdx`)
  const mdPath = path.join(contentDir, `${slug}.md`)

  let filePath: string
  if (fs.existsSync(mdxPath)) {
    filePath = mdxPath
  } else if (fs.existsSync(mdPath)) {
    filePath = mdPath
  } else {
    return null
  }

  const fileContent = fs.readFileSync(filePath, 'utf-8')
  const { data, content } = matter(fileContent)

  return {
    slug,
    title: data.title ?? '',
    description: data.description ?? '',
    date: data.date ?? '',
    author: data.author ?? 'Iron Volume',
    category: data.category ?? '',
    tags: data.tags ?? [],
    // Mirror the runtime default in lib/blog.ts: every post has a per-post
    // dynamic OG card (app/blog/[slug]/opengraph-image.tsx) so featured-image,
    // OpenGraph, Twitter, and BlogPosting Schema checks all see a valid asset
    // even when the MDX frontmatter omits an explicit image.
    image: data.image || `/blog/${slug}/opengraph-image`,
    ...(Array.isArray(data.faqs) && data.faqs.length > 0 ? { faqs: data.faqs } : {}),
    ...(data.howTo && Array.isArray(data.howTo.steps) && data.howTo.steps.length > 0
      ? { howTo: data.howTo }
      : {}),
    content,
  }
}

export function getAllBlogSlugs(): string[] {
  const contentDir = path.join(process.cwd(), 'content', 'blog')

  if (!fs.existsSync(contentDir)) {
    return []
  }

  return fs
    .readdirSync(contentDir)
    .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
    .map((file) => file.replace(/\.mdx?$/, ''))
}

/**
 * Load minimal metadata for all posts (used for duplicate detection)
 */
function getAllPostsMetadata(): Array<{
  slug: string
  title: string
  description: string
}> {
  const contentDir = path.join(process.cwd(), 'content', 'blog')

  if (!fs.existsSync(contentDir)) {
    return []
  }

  const files = fs
    .readdirSync(contentDir)
    .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))

  return files.map((file) => {
    const slug = file.replace(/\.mdx?$/, '')
    const filePath = path.join(contentDir, file)
    const fileContent = fs.readFileSync(filePath, 'utf-8')
    const { data } = matter(fileContent)

    return {
      slug,
      title: data.title ?? '',
      description: data.description ?? '',
    }
  })
}

export function analyzeAllBlogPosts(): SEOAnalysisReport[] {
  const slugs = getAllBlogSlugs()
  const reports: SEOAnalysisReport[] = []

  for (const slug of slugs) {
    const post = loadBlogPost(slug)
    if (post) {
      reports.push(analyzeBlogPost(post))
    }
  }

  return reports.sort((a, b) => a.overallScore - b.overallScore)
}

// ============================================================================
// Report Formatting
// ============================================================================

export function formatReportAsText(report: SEOAnalysisReport): string {
  const lines: string[] = []

  lines.push('═'.repeat(70))
  lines.push(`SEO ANALYSIS: ${report.title}`)
  lines.push(`Slug: /blog/${report.slug}`)
  lines.push('═'.repeat(70))
  lines.push('')
  lines.push(`SCORE: ${report.overallScore}/100 (Grade: ${report.grade})`)
  lines.push(
    `✓ ${report.passCount} passed | ⚠ ${report.warningCount} warnings | ✗ ${report.failCount} failed`
  )
  lines.push('')
  lines.push(report.summary)
  lines.push('')
  lines.push('─'.repeat(70))
  lines.push('DETAILED CHECKS')
  lines.push('─'.repeat(70))

  // Group by category
  const categories: SEOCategory[] = [
    'meta',
    'content',
    'structure',
    'technical',
    'social',
    'schema',
    'readability',
  ]
  const categoryNames: Record<SEOCategory, string> = {
    meta: 'Meta & Keywords',
    content: 'Content Quality',
    structure: 'Document Structure',
    technical: 'Technical SEO',
    social: 'Social Sharing',
    schema: 'Structured Data',
    readability: 'Readability',
  }

  for (const category of categories) {
    const categoryChecks = report.checks.filter((c) => c.category === category)
    if (categoryChecks.length === 0) continue

    lines.push('')
    lines.push(`▸ ${categoryNames[category].toUpperCase()}`)

    for (const check of categoryChecks) {
      const icon = check.score === 'pass' ? '✓' : check.score === 'warning' ? '⚠' : '✗'
      lines.push(`  ${icon} ${check.name}: ${check.message}`)
      if (check.suggestion) {
        lines.push(`    └─ ${check.suggestion}`)
      }
    }
  }

  lines.push('')
  lines.push('═'.repeat(70))

  return lines.join('\n')
}

export function formatSummaryTable(reports: SEOAnalysisReport[]): string {
  const lines: string[] = []

  lines.push('')
  lines.push('═'.repeat(80))
  lines.push('BLOG SEO ANALYSIS SUMMARY')
  lines.push('═'.repeat(80))
  lines.push('')
  lines.push('| Score | Grade | Post                                              | Issues  |')
  lines.push('|-------|-------|---------------------------------------------------|---------|')

  for (const report of reports) {
    const title =
      report.title.length > 47 ? report.title.substring(0, 44) + '...' : report.title.padEnd(47)
    const issues = `${report.warningCount}W/${report.failCount}F`
    lines.push(
      `| ${String(report.overallScore).padStart(3)}%  |   ${report.grade}   | ${title} | ${issues.padStart(7)} |`
    )
  }

  lines.push('')

  // Overall stats
  const avgScore = Math.round(reports.reduce((sum, r) => sum + r.overallScore, 0) / reports.length)
  const totalFails = reports.reduce((sum, r) => sum + r.failCount, 0)
  const totalWarnings = reports.reduce((sum, r) => sum + r.warningCount, 0)

  lines.push(`Average Score: ${avgScore}%`)
  lines.push(`Total Issues: ${totalWarnings} warnings, ${totalFails} failures`)
  lines.push('')

  return lines.join('\n')
}
