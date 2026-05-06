#!/usr/bin/env npx tsx
// cofferdam-ignore-file: Warning.NoConsoleLog: CLI tool — console.* is the intended user-facing output
/**
 * Live Site SEO Analyzer
 *
 * Analyzes live web pages from a sitemap URL.
 * Fetches actual HTML and validates real metadata, structured data, and more.
 *
 * Usage:
 *   pnpm seo:live                              # Analyze ironvolume.com
 *   pnpm seo:live https://example.com          # Analyze custom site
 *   pnpm seo:live --url https://example.com/page  # Analyze single URL
 *   pnpm seo:live --blog-only                  # Only analyze /blog pages
 *   pnpm seo:live --json                       # Output as JSON
 */

// ============================================================================
// Types
// ============================================================================

type SEOScore = 'pass' | 'warning' | 'fail'
type SEOCategory = 'meta' | 'content' | 'technical' | 'social' | 'schema' | 'performance'

interface SEOCheckResult {
  name: string
  category: SEOCategory
  score: SEOScore
  message: string
  suggestion?: string
  value?: string | number
}

interface PageAnalysis {
  url: string
  status: number
  overallScore: number
  grade: string
  passCount: number
  warningCount: number
  failCount: number
  checks: SEOCheckResult[]
  timing: number
  error?: string
}

interface SiteAnalysis {
  siteUrl: string
  timestamp: string
  totalPages: number
  averageScore: number
  pages: PageAnalysis[]
}

interface ExtractedMetadata {
  title?: string
  description?: string
  canonical?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  ogType?: string
  ogUrl?: string
  twitterCard?: string
  twitterTitle?: string
  twitterDescription?: string
  twitterImage?: string
  robots?: string
  author?: string
  datePublished?: string
  dateModified?: string
  h1s: string[]
  h2s: string[]
  images: { src: string; alt: string }[]
  links: { href: string; text: string; isInternal: boolean }[]
  wordCount: number
  jsonLd: Record<string, unknown>[]
  responseHeaders: Record<string, string>
}

// ============================================================================
// Configuration
// ============================================================================

const DEFAULT_SITE = 'https://ironvolume.com'
const USER_AGENT = 'Mozilla/5.0 (compatible; SEOAnalyzer/1.0; +https://ironvolume.com)'
const REQUEST_TIMEOUT = 10000
const CONCURRENT_REQUESTS = 3

// ============================================================================
// CLI Argument Parsing
// ============================================================================

interface CLIOptions {
  siteUrl: string
  singleUrl?: string
  blogOnly: boolean
  json: boolean
  help: boolean
  verbose: boolean
}

function parseArgs(): CLIOptions {
  const args = process.argv.slice(2)
  const options: CLIOptions = {
    siteUrl: DEFAULT_SITE,
    blogOnly: false,
    json: false,
    help: false,
    verbose: false,
  }

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--json' || arg === '-j') {
      options.json = true
    } else if (arg === '--blog-only' || arg === '-b') {
      options.blogOnly = true
    } else if (arg === '--help' || arg === '-h') {
      options.help = true
    } else if (arg === '--verbose' || arg === '-v') {
      options.verbose = true
    } else if (arg === '--url' || arg === '-u') {
      options.singleUrl = args[++i]
    } else if (arg.startsWith('http')) {
      options.siteUrl = arg.replace(/\/$/, '')
    }
  }

  return options
}

// ============================================================================
// Fetching Utilities
// ============================================================================

async function fetchWithTimeout(url: string, timeout: number = REQUEST_TIMEOUT): Promise<Response> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    })
    clearTimeout(timeoutId)
    return response
  } catch (error) {
    clearTimeout(timeoutId)
    throw error
  }
}

async function fetchSitemap(siteUrl: string): Promise<string[]> {
  const sitemapUrl = `${siteUrl}/sitemap.xml`
  console.log(`Fetching sitemap from ${sitemapUrl}...`)

  try {
    const response = await fetchWithTimeout(sitemapUrl)
    if (!response.ok) {
      throw new Error(`Sitemap returned ${response.status}`)
    }

    const xml = await response.text()
    const urls: string[] = []

    // Parse URLs from sitemap XML
    const locRegex = /<loc>([^<]+)<\/loc>/g
    let match
    while ((match = locRegex.exec(xml)) !== null) {
      urls.push(match[1])
    }

    console.log(`Found ${urls.length} URLs in sitemap`)
    return urls
  } catch (error) {
    console.error(`Failed to fetch sitemap: ${error}`)
    return []
  }
}

async function fetchPage(url: string): Promise<{
  html: string
  status: number
  headers: Record<string, string>
  timing: number
}> {
  const start = Date.now()

  try {
    const response = await fetchWithTimeout(url)
    const html = await response.text()
    const timing = Date.now() - start

    const headers: Record<string, string> = {}
    response.headers.forEach((value, key) => {
      headers[key] = value
    })

    return { html, status: response.status, headers, timing }
  } catch {
    return {
      html: '',
      status: 0,
      headers: {},
      timing: Date.now() - start,
    }
  }
}

// ============================================================================
// HTML Parsing & Metadata Extraction
// ============================================================================

/** Maps lowercase meta name/property attribute values to ExtractedMetadata keys. */
const META_NAME_TO_FIELD: Record<string, keyof ExtractedMetadata> = {
  description: 'description',
  author: 'author',
  robots: 'robots',
  'og:title': 'ogTitle',
  'og:description': 'ogDescription',
  'og:image': 'ogImage',
  'og:type': 'ogType',
  'og:url': 'ogUrl',
  'twitter:card': 'twitterCard',
  'twitter:title': 'twitterTitle',
  'twitter:description': 'twitterDescription',
  'twitter:image': 'twitterImage',
  'article:published_time': 'datePublished',
  'article:modified_time': 'dateModified',
}

function extractTitle(html: string): string | undefined {
  const m = html.match(/<title[^>]*>([^<]+)<\/title>/i)
  return m ? decodeHtmlEntities(m[1].trim()) : undefined
}

function extractCanonical(html: string): string | undefined {
  const m = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)
  return m ? m[1] : undefined
}

function extractMetaTags(html: string, metadata: ExtractedMetadata): void {
  const metaRegex = /<meta\s+([^>]+)>/gi
  let m
  while ((m = metaRegex.exec(html)) !== null) {
    const attrs = m[1]
    const name =
      getAttr(attrs, 'name') || getAttr(attrs, 'property') || getAttr(attrs, 'http-equiv')
    const content = getAttr(attrs, 'content')
    if (name && content) {
      const field = META_NAME_TO_FIELD[name.toLowerCase()]
      if (field) {
        ;(metadata as unknown as Record<string, unknown>)[field] = content
      }
    }
  }
}

function extractHeadings(html: string, tag: 'h1' | 'h2'): string[] {
  const results: string[] = []
  const regex = new RegExp(`<${tag}[^>]*>([^<]+)<\\/${tag}>`, 'gi')
  let m
  while ((m = regex.exec(html)) !== null) {
    results.push(decodeHtmlEntities(m[1].trim()))
  }
  return results
}

function extractImages(html: string): { src: string; alt: string }[] {
  const results: { src: string; alt: string }[] = []
  const imgRegex = /<img[^>]+>/gi
  let m
  while ((m = imgRegex.exec(html)) !== null) {
    const src = getAttr(m[0], 'src') ?? ''
    const alt = getAttr(m[0], 'alt') ?? ''
    if (src) results.push({ src, alt })
  }
  return results
}

function extractLinks(
  html: string,
  url: string
): { href: string; text: string; isInternal: boolean }[] {
  const results: { href: string; text: string; isInternal: boolean }[] = []
  const baseUrl = new URL(url).origin
  const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>([^<]*)<\/a>/gi
  let m
  while ((m = linkRegex.exec(html)) !== null) {
    const href = m[1]
    const text = decodeHtmlEntities(m[2].trim())
    const isInternal = href.startsWith('/') || href.startsWith(baseUrl) || href.startsWith('#')
    results.push({ href, text, isInternal })
  }
  return results
}

function extractWordCount(html: string): number {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)
  if (!bodyMatch) return 0
  const text = bodyMatch[1]
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.split(/\s+/).filter((w) => w.length > 0).length
}

function extractJsonLd(html: string): Record<string, unknown>[] {
  const results: Record<string, unknown>[] = []
  const regex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let m
  while ((m = regex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(m[1]) as Record<string, unknown> | Record<string, unknown>[]
      if (Array.isArray(parsed)) {
        results.push(...parsed)
      } else {
        results.push(parsed)
      }
    } catch {
      // Invalid JSON-LD, skip
    }
  }
  return results
}

function extractMetadata(
  html: string,
  url: string,
  headers: Record<string, string>
): ExtractedMetadata {
  const metadata: ExtractedMetadata = {
    h1s: [],
    h2s: [],
    images: [],
    links: [],
    wordCount: 0,
    jsonLd: [],
    responseHeaders: headers,
  }

  metadata.title = extractTitle(html)
  metadata.canonical = extractCanonical(html)
  extractMetaTags(html, metadata)
  metadata.h1s = extractHeadings(html, 'h1')
  metadata.h2s = extractHeadings(html, 'h2')
  metadata.images = extractImages(html)
  metadata.links = extractLinks(html, url)
  metadata.wordCount = extractWordCount(html)
  metadata.jsonLd = extractJsonLd(html)

  return metadata
}

function getAttr(str: string, attr: string): string | undefined {
  const regex = new RegExp(`${attr}=["']([^"']+)["']`, 'i')
  const match = str.match(regex)
  return match ? match[1] : undefined
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

// ============================================================================
// SEO Check Functions
// ============================================================================

function checkTitle(metadata: ExtractedMetadata): SEOCheckResult {
  if (!metadata.title) {
    return {
      name: 'Page Title',
      category: 'meta',
      score: 'fail',
      message: 'Missing page title',
      suggestion: 'Add a <title> tag to the page.',
    }
  }

  const length = metadata.title.length
  if (length < 30) {
    return {
      name: 'Page Title',
      category: 'meta',
      score: 'warning',
      message: `Title too short (${length} chars)`,
      suggestion: 'Expand title to 30-60 characters.',
      value: length,
    }
  }

  if (length > 60) {
    return {
      name: 'Page Title',
      category: 'meta',
      score: 'warning',
      message: `Title may be truncated (${length} chars)`,
      suggestion: 'Shorten title to under 60 characters.',
      value: length,
    }
  }

  return {
    name: 'Page Title',
    category: 'meta',
    score: 'pass',
    message: `Title length optimal (${length} chars)`,
    value: length,
  }
}

function checkMetaDescription(metadata: ExtractedMetadata): SEOCheckResult {
  if (!metadata.description) {
    return {
      name: 'Meta Description',
      category: 'meta',
      score: 'fail',
      message: 'Missing meta description',
      suggestion: 'Add a meta description for better CTR.',
    }
  }

  const length = metadata.description.length
  if (length < 120) {
    return {
      name: 'Meta Description',
      category: 'meta',
      score: 'warning',
      message: `Description too short (${length} chars)`,
      suggestion: 'Expand to 120-160 characters.',
      value: length,
    }
  }

  if (length > 160) {
    return {
      name: 'Meta Description',
      category: 'meta',
      score: 'warning',
      message: `Description may be truncated (${length} chars)`,
      suggestion: 'Shorten to under 160 characters.',
      value: length,
    }
  }

  return {
    name: 'Meta Description',
    category: 'meta',
    score: 'pass',
    message: `Description length optimal (${length} chars)`,
    value: length,
  }
}

function checkCanonical(metadata: ExtractedMetadata, url: string): SEOCheckResult {
  if (!metadata.canonical) {
    return {
      name: 'Canonical URL',
      category: 'technical',
      score: 'warning',
      message: 'No canonical URL specified',
      suggestion: 'Add a canonical link to prevent duplicate content issues.',
    }
  }

  // Check if canonical matches current URL (allowing for trailing slash differences)
  const normalizedCanonical = metadata.canonical.replace(/\/$/, '')
  const normalizedUrl = url.replace(/\/$/, '')

  if (normalizedCanonical !== normalizedUrl) {
    return {
      name: 'Canonical URL',
      category: 'technical',
      score: 'warning',
      message: 'Canonical differs from page URL',
      suggestion: `Canonical: ${metadata.canonical}`,
      value: metadata.canonical,
    }
  }

  return {
    name: 'Canonical URL',
    category: 'technical',
    score: 'pass',
    message: 'Canonical URL correctly set',
    value: metadata.canonical,
  }
}

function checkH1(metadata: ExtractedMetadata): SEOCheckResult {
  if (metadata.h1s.length === 0) {
    return {
      name: 'H1 Heading',
      category: 'content',
      score: 'fail',
      message: 'No H1 heading found',
      suggestion: 'Add exactly one H1 heading for the main page topic.',
    }
  }

  if (metadata.h1s.length > 1) {
    return {
      name: 'H1 Heading',
      category: 'content',
      score: 'warning',
      message: `Multiple H1s found (${metadata.h1s.length})`,
      suggestion: 'Use only one H1 per page.',
      value: metadata.h1s.length,
    }
  }

  return {
    name: 'H1 Heading',
    category: 'content',
    score: 'pass',
    message: `H1 present: "${metadata.h1s[0].substring(0, 40)}..."`,
    value: metadata.h1s[0],
  }
}

function checkOpenGraph(metadata: ExtractedMetadata): SEOCheckResult {
  const missing: string[] = []

  if (!metadata.ogTitle) missing.push('og:title')
  if (!metadata.ogDescription) missing.push('og:description')
  if (!metadata.ogImage) missing.push('og:image')
  if (!metadata.ogUrl) missing.push('og:url')

  if (missing.length > 2) {
    return {
      name: 'OpenGraph Tags',
      category: 'social',
      score: 'fail',
      message: `Missing OG tags: ${missing.join(', ')}`,
      suggestion: 'Add OpenGraph meta tags for social sharing.',
    }
  }

  if (missing.length > 0) {
    return {
      name: 'OpenGraph Tags',
      category: 'social',
      score: 'warning',
      message: `Incomplete OG tags: ${missing.join(', ')}`,
      suggestion: 'Add missing OpenGraph tags for better social previews.',
    }
  }

  return {
    name: 'OpenGraph Tags',
    category: 'social',
    score: 'pass',
    message: 'All OpenGraph tags present',
  }
}

function checkTwitterCards(metadata: ExtractedMetadata): SEOCheckResult {
  if (!metadata.twitterCard) {
    return {
      name: 'Twitter Cards',
      category: 'social',
      score: 'warning',
      message: 'No Twitter card type specified',
      suggestion: 'Add twitter:card meta tag (summary_large_image recommended).',
    }
  }

  const missing: string[] = []
  if (!metadata.twitterTitle && !metadata.ogTitle) missing.push('title')
  if (!metadata.twitterDescription && !metadata.ogDescription) missing.push('description')
  if (!metadata.twitterImage && !metadata.ogImage) missing.push('image')

  if (missing.length > 0) {
    return {
      name: 'Twitter Cards',
      category: 'social',
      score: 'warning',
      message: `Twitter card may be incomplete: ${missing.join(', ')}`,
      suggestion: 'Twitter falls back to OG tags, but explicit tags are better.',
    }
  }

  return {
    name: 'Twitter Cards',
    category: 'social',
    score: 'pass',
    message: `Twitter card: ${metadata.twitterCard}`,
    value: metadata.twitterCard,
  }
}

function checkJsonLd(metadata: ExtractedMetadata, url: string): SEOCheckResult {
  if (metadata.jsonLd.length === 0) {
    return {
      name: 'JSON-LD Schema',
      category: 'schema',
      score: 'warning',
      message: 'No JSON-LD structured data found',
      suggestion: 'Add JSON-LD schema markup for rich results.',
    }
  }

  const types = metadata.jsonLd.map((item) => item['@type'] as string).filter(Boolean)

  // Check for blog-specific schemas on blog pages
  const isBlogPage = url.includes('/blog/')
  if (isBlogPage && !types.some((t) => ['BlogPosting', 'Article', 'NewsArticle'].includes(t))) {
    return {
      name: 'JSON-LD Schema',
      category: 'schema',
      score: 'warning',
      message: `Found: ${types.join(', ')} (missing BlogPosting)`,
      suggestion: 'Add BlogPosting schema for blog articles.',
    }
  }

  return {
    name: 'JSON-LD Schema',
    category: 'schema',
    score: 'pass',
    message: `Schema types: ${types.join(', ')}`,
    value: types.join(', '),
  }
}

function checkRobots(metadata: ExtractedMetadata): SEOCheckResult {
  if (!metadata.robots) {
    return {
      name: 'Robots Meta',
      category: 'technical',
      score: 'pass',
      message: 'No robots meta (defaults to index, follow)',
    }
  }

  const robots = metadata.robots.toLowerCase()
  if (robots.includes('noindex')) {
    return {
      name: 'Robots Meta',
      category: 'technical',
      score: 'warning',
      message: 'Page set to noindex',
      suggestion: 'This page will not appear in search results.',
      value: metadata.robots,
    }
  }

  return {
    name: 'Robots Meta',
    category: 'technical',
    score: 'pass',
    message: `Robots: ${metadata.robots}`,
    value: metadata.robots,
  }
}

function checkImageAlts(metadata: ExtractedMetadata): SEOCheckResult {
  if (metadata.images.length === 0) {
    return {
      name: 'Image Alt Text',
      category: 'content',
      score: 'pass',
      message: 'No images on page',
    }
  }

  const missingAlt = metadata.images.filter((img) => !img.alt || img.alt.trim() === '')

  if (missingAlt.length > 0) {
    const percentage = Math.round((missingAlt.length / metadata.images.length) * 100)
    return {
      name: 'Image Alt Text',
      category: 'content',
      score: percentage > 50 ? 'fail' : 'warning',
      message: `${missingAlt.length}/${metadata.images.length} images missing alt text`,
      suggestion: 'Add descriptive alt text to all images.',
      value: `${percentage}% missing`,
    }
  }

  return {
    name: 'Image Alt Text',
    category: 'content',
    score: 'pass',
    message: `All ${metadata.images.length} images have alt text`,
    value: metadata.images.length,
  }
}

function checkInternalLinks(metadata: ExtractedMetadata): SEOCheckResult {
  const internalLinks = metadata.links.filter((l) => l.isInternal)

  if (internalLinks.length === 0) {
    return {
      name: 'Internal Links',
      category: 'technical',
      score: 'warning',
      message: 'No internal links found',
      suggestion: 'Add internal links to improve site navigation.',
    }
  }

  if (internalLinks.length < 3) {
    return {
      name: 'Internal Links',
      category: 'technical',
      score: 'warning',
      message: `Only ${internalLinks.length} internal links`,
      suggestion: 'Add more internal links for better crawlability.',
      value: internalLinks.length,
    }
  }

  return {
    name: 'Internal Links',
    category: 'technical',
    score: 'pass',
    message: `${internalLinks.length} internal links`,
    value: internalLinks.length,
  }
}

function checkResponseTime(timing: number): SEOCheckResult {
  if (timing > 3000) {
    return {
      name: 'Response Time',
      category: 'performance',
      score: 'fail',
      message: `Slow response (${timing}ms)`,
      suggestion: 'Page takes over 3s to respond. Optimize server performance.',
      value: timing,
    }
  }

  if (timing > 1000) {
    return {
      name: 'Response Time',
      category: 'performance',
      score: 'warning',
      message: `Moderate response time (${timing}ms)`,
      suggestion: 'Consider optimizing for faster response.',
      value: timing,
    }
  }

  return {
    name: 'Response Time',
    category: 'performance',
    score: 'pass',
    message: `Fast response (${timing}ms)`,
    value: timing,
  }
}

function checkHTTPS(url: string): SEOCheckResult {
  if (!url.startsWith('https://')) {
    return {
      name: 'HTTPS',
      category: 'technical',
      score: 'fail',
      message: 'Page not served over HTTPS',
      suggestion: 'Use HTTPS for security and SEO benefits.',
    }
  }

  return {
    name: 'HTTPS',
    category: 'technical',
    score: 'pass',
    message: 'Page served over HTTPS',
  }
}

function checkContentLength(metadata: ExtractedMetadata, url: string): SEOCheckResult {
  // Different thresholds for blog vs other pages
  const isBlogPage = url.includes('/blog/')
  const minWords = isBlogPage ? 500 : 100
  const idealWords = isBlogPage ? 1000 : 300

  if (metadata.wordCount < minWords) {
    return {
      name: 'Content Length',
      category: 'content',
      score: 'warning',
      message: `Thin content (${metadata.wordCount} words)`,
      suggestion: `Aim for ${idealWords}+ words for better rankings.`,
      value: metadata.wordCount,
    }
  }

  return {
    name: 'Content Length',
    category: 'content',
    score: 'pass',
    message: `Content length: ${metadata.wordCount} words`,
    value: metadata.wordCount,
  }
}

// ============================================================================
// Page Analysis
// ============================================================================

async function analyzePage(url: string): Promise<PageAnalysis> {
  const { html, status, headers, timing } = await fetchPage(url)

  if (status === 0) {
    return {
      url,
      status: 0,
      overallScore: 0,
      grade: 'F',
      passCount: 0,
      warningCount: 0,
      failCount: 1,
      checks: [
        {
          name: 'Page Fetch',
          category: 'technical',
          score: 'fail',
          message: 'Failed to fetch page',
          suggestion: 'Check if the URL is accessible.',
        },
      ],
      timing,
      error: 'Failed to fetch page',
    }
  }

  if (status >= 400) {
    return {
      url,
      status,
      overallScore: 0,
      grade: 'F',
      passCount: 0,
      warningCount: 0,
      failCount: 1,
      checks: [
        {
          name: 'HTTP Status',
          category: 'technical',
          score: 'fail',
          message: `HTTP ${status} error`,
          suggestion: 'Fix the HTTP error.',
        },
      ],
      timing,
      error: `HTTP ${status}`,
    }
  }

  const metadata = extractMetadata(html, url, headers)

  const checks: SEOCheckResult[] = [
    checkTitle(metadata),
    checkMetaDescription(metadata),
    checkCanonical(metadata, url),
    checkH1(metadata),
    checkOpenGraph(metadata),
    checkTwitterCards(metadata),
    checkJsonLd(metadata, url),
    checkRobots(metadata),
    checkImageAlts(metadata),
    checkInternalLinks(metadata),
    checkResponseTime(timing),
    checkHTTPS(url),
    checkContentLength(metadata, url),
  ]

  const passCount = checks.filter((c) => c.score === 'pass').length
  const warningCount = checks.filter((c) => c.score === 'warning').length
  const failCount = checks.filter((c) => c.score === 'fail').length

  const totalScore = passCount * 100 + warningCount * 50
  const maxScore = checks.length * 100
  const overallScore = Math.round((totalScore / maxScore) * 100)

  let grade: string
  if (overallScore >= 90) grade = 'A'
  else if (overallScore >= 80) grade = 'B'
  else if (overallScore >= 70) grade = 'C'
  else if (overallScore >= 60) grade = 'D'
  else grade = 'F'

  return {
    url,
    status,
    overallScore,
    grade,
    passCount,
    warningCount,
    failCount,
    checks,
    timing,
  }
}

// ============================================================================
// Output Formatting
// ============================================================================

function colorize(text: string, color: 'green' | 'yellow' | 'red' | 'cyan' | 'bold'): string {
  const colors: Record<string, string> = {
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    cyan: '\x1b[36m',
    bold: '\x1b[1m',
    reset: '\x1b[0m',
  }
  return `${colors[color]}${text}${colors.reset}`
}

function getScoreColor(score: number): 'green' | 'yellow' | 'red' {
  if (score >= 80) return 'green'
  if (score >= 60) return 'yellow'
  return 'red'
}

function formatCheckIcon(score: SEOScore): string {
  switch (score) {
    case 'pass':
      return colorize('✓', 'green')
    case 'warning':
      return colorize('⚠', 'yellow')
    case 'fail':
      return colorize('✗', 'red')
  }
}

function printPageReport(analysis: PageAnalysis): void {
  const scoreColor = getScoreColor(analysis.overallScore)

  console.log('\n' + colorize('─'.repeat(70), 'cyan'))
  console.log(colorize(analysis.url, 'bold'))
  console.log(
    `Score: ${colorize(`${analysis.overallScore}%`, scoreColor)} [${colorize(analysis.grade, scoreColor)}] | ` +
      `${colorize(`✓${analysis.passCount}`, 'green')} ${colorize(`⚠${analysis.warningCount}`, 'yellow')} ${colorize(`✗${analysis.failCount}`, 'red')} | ` +
      `${analysis.timing}ms`
  )

  // Group non-passing checks
  const issues = analysis.checks.filter((c) => c.score !== 'pass')
  if (issues.length > 0) {
    for (const check of issues) {
      console.log(`  ${formatCheckIcon(check.score)} ${check.name}: ${check.message}`)
      if (check.suggestion) {
        console.log(`    └─ ${colorize(check.suggestion, 'cyan')}`)
      }
    }
  }
}

function printSummary(analysis: SiteAnalysis): void {
  console.log('\n' + colorize('═'.repeat(70), 'cyan'))
  console.log(colorize('LIVE SITE SEO ANALYSIS', 'bold'))
  console.log(`Site: ${analysis.siteUrl}`)
  console.log(`Analyzed: ${analysis.totalPages} pages`)
  console.log(colorize('═'.repeat(70), 'cyan'))

  const avgColor = getScoreColor(analysis.averageScore)
  console.log(`\nAverage Score: ${colorize(`${analysis.averageScore}%`, avgColor)}`)

  // Sort by score ascending
  const sorted = [...analysis.pages].sort((a, b) => a.overallScore - b.overallScore)

  console.log('\n' + colorize('Pages by Score:', 'bold'))
  for (const page of sorted) {
    const scoreColor = getScoreColor(page.overallScore)
    const shortUrl = page.url.replace(analysis.siteUrl, '')
    console.log(
      `  ${colorize(`${page.overallScore}%`.padStart(4), scoreColor)} [${colorize(page.grade, scoreColor)}] ${shortUrl}`
    )
  }
}

function printHelp(): void {
  console.log(`
${colorize('Live Site SEO Analyzer', 'bold')}

Analyze live web pages from a sitemap.

${colorize('Usage:', 'cyan')}
  pnpm seo:live                              Analyze ironvolume.com
  pnpm seo:live https://example.com          Analyze custom site
  pnpm seo:live --url https://example.com/p  Analyze single URL
  pnpm seo:live --blog-only                  Only analyze /blog pages

${colorize('Options:', 'cyan')}
  -u, --url <url>    Analyze a single URL
  -b, --blog-only    Only analyze blog pages
  -j, --json         Output as JSON
  -v, --verbose      Show all checks (not just failures)
  -h, --help         Show this help message

${colorize('Examples:', 'cyan')}
  pnpm seo:live --blog-only
  pnpm seo:live --url https://ironvolume.com/blog/work-capacity-training-complete-guide
  pnpm seo:live https://example.com --json > report.json
`)
}

// ============================================================================
// Concurrency Control
// ============================================================================

async function analyzeWithConcurrency(
  urls: string[],
  concurrency: number
): Promise<PageAnalysis[]> {
  const results: PageAnalysis[] = []
  const queue = [...urls]

  async function worker(): Promise<void> {
    while (queue.length > 0) {
      const url = queue.shift()
      if (url) {
        process.stdout.write(`\rAnalyzing: ${results.length + 1}/${urls.length}...`)
        const analysis = await analyzePage(url)
        results.push(analysis)
      }
    }
  }

  const workers = Array(concurrency)
    .fill(null)
    .map(() => worker())
  await Promise.all(workers)

  console.log('\r' + ' '.repeat(50) + '\r')
  return results
}

// ============================================================================
// Main Entry Point
// ============================================================================

async function main(): Promise<void> {
  const options = parseArgs()

  if (options.help) {
    printHelp()
    process.exit(0)
  }

  console.log(colorize('\nLive Site SEO Analyzer', 'bold'))
  console.log(colorize('─'.repeat(40), 'cyan'))

  let urls: string[]

  if (options.singleUrl) {
    urls = [options.singleUrl]
  } else {
    urls = await fetchSitemap(options.siteUrl)

    if (urls.length === 0) {
      console.error(colorize('No URLs found in sitemap.', 'red'))
      process.exit(1)
    }

    if (options.blogOnly) {
      urls = urls.filter((u) => u.includes('/blog'))
      console.log(`Filtered to ${urls.length} blog URLs`)
    }
  }

  const pages = await analyzeWithConcurrency(urls, CONCURRENT_REQUESTS)

  const averageScore = Math.round(pages.reduce((sum, p) => sum + p.overallScore, 0) / pages.length)

  const analysis: SiteAnalysis = {
    siteUrl: options.siteUrl,
    timestamp: new Date().toISOString(),
    totalPages: pages.length,
    averageScore,
    pages,
  }

  if (options.json) {
    console.log(JSON.stringify(analysis, null, 2))
  } else {
    printSummary(analysis)

    // Print detailed reports for pages with issues
    const pagesWithIssues = pages.filter((p) => p.failCount > 0 || p.warningCount > 0)
    if (pagesWithIssues.length > 0) {
      console.log('\n' + colorize('DETAILED ISSUES', 'bold'))
      for (const page of pagesWithIssues) {
        printPageReport(page)
      }
    }
  }
}

main().catch(console.error)
