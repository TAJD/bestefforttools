#!/usr/bin/env npx tsx
// cofferdam-ignore-file: Warning.NoConsoleLog: CLI tool — console.* is the intended user-facing output
/**
 * SEO Analysis CLI Tool
 *
 * Usage:
 *   pnpm seo                    # Analyze all blog posts
 *   pnpm seo <slug>             # Analyze specific post
 *   pnpm seo --json             # Output as JSON
 *   pnpm seo --fails-only       # Show only failed checks
 *   pnpm seo --summary          # Show summary table only
 */

import {
  analyzeBlogPost,
  analyzeAllBlogPosts,
  loadBlogPost,
  getAllBlogSlugs,
  type SEOAnalysisReport,
} from '../lib/seoAnalyzer'

// ============================================================================
// CLI Argument Parsing
// ============================================================================

interface CLIOptions {
  slug?: string
  json: boolean
  failsOnly: boolean
  summaryOnly: boolean
  help: boolean
}

function parseArgs(): CLIOptions {
  const args = process.argv.slice(2)
  const options: CLIOptions = {
    json: false,
    failsOnly: false,
    summaryOnly: false,
    help: false,
  }

  for (const arg of args) {
    if (arg === '--json' || arg === '-j') {
      options.json = true
    } else if (arg === '--fails-only' || arg === '-f') {
      options.failsOnly = true
    } else if (arg === '--summary' || arg === '-s') {
      options.summaryOnly = true
    } else if (arg === '--help' || arg === '-h') {
      options.help = true
    } else if (!arg.startsWith('-')) {
      options.slug = arg
    }
  }

  return options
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

function formatCheckIcon(score: 'pass' | 'warning' | 'fail'): string {
  switch (score) {
    case 'pass':
      return colorize('✓', 'green')
    case 'warning':
      return colorize('⚠', 'yellow')
    case 'fail':
      return colorize('✗', 'red')
  }
}

function printColoredReport(report: SEOAnalysisReport, failsOnly: boolean): void {
  console.log('\n' + colorize('═'.repeat(70), 'cyan'))
  console.log(colorize(`SEO ANALYSIS: ${report.title}`, 'bold'))
  console.log(`Slug: /blog/${report.slug}`)
  console.log(colorize('═'.repeat(70), 'cyan'))

  const scoreColor = getScoreColor(report.overallScore)
  console.log(
    `\nSCORE: ${colorize(`${report.overallScore}/100`, scoreColor)} (Grade: ${colorize(report.grade, scoreColor)})`
  )
  console.log(
    `${colorize(`✓ ${report.passCount}`, 'green')} passed | ${colorize(`⚠ ${report.warningCount}`, 'yellow')} warnings | ${colorize(`✗ ${report.failCount}`, 'red')} failed`
  )
  console.log(`\n${report.summary}`)

  console.log('\n' + colorize('─'.repeat(70), 'cyan'))
  console.log(colorize('DETAILED CHECKS', 'bold'))
  console.log(colorize('─'.repeat(70), 'cyan'))

  const categories = [
    'meta',
    'content',
    'structure',
    'technical',
    'social',
    'schema',
    'readability',
  ] as const
  const categoryNames: Record<string, string> = {
    meta: 'Meta & Keywords',
    content: 'Content Quality',
    structure: 'Document Structure',
    technical: 'Technical SEO',
    social: 'Social Sharing',
    schema: 'Structured Data',
    readability: 'Readability',
  }

  for (const category of categories) {
    let categoryChecks = report.checks.filter((c) => c.category === category)

    if (failsOnly) {
      categoryChecks = categoryChecks.filter((c) => c.score !== 'pass')
    }

    if (categoryChecks.length === 0) continue

    console.log(`\n${colorize(`▸ ${categoryNames[category].toUpperCase()}`, 'bold')}`)

    for (const check of categoryChecks) {
      const icon = formatCheckIcon(check.score)
      console.log(`  ${icon} ${check.name}: ${check.message}`)
      if (check.suggestion) {
        console.log(`    └─ ${colorize(check.suggestion, 'cyan')}`)
      }
    }
  }

  console.log('\n' + colorize('═'.repeat(70), 'cyan') + '\n')
}

function printColoredSummary(reports: SEOAnalysisReport[]): void {
  console.log('\n' + colorize('═'.repeat(80), 'cyan'))
  console.log(colorize('BLOG SEO ANALYSIS SUMMARY', 'bold'))
  console.log(colorize('═'.repeat(80), 'cyan') + '\n')

  // Sort by score ascending (worst first)
  const sorted = [...reports].sort((a, b) => a.overallScore - b.overallScore)

  for (const report of sorted) {
    const scoreColor = getScoreColor(report.overallScore)
    const score = colorize(`${report.overallScore}%`.padStart(4), scoreColor)
    const grade = colorize(report.grade, scoreColor)
    const title = report.title.length > 45 ? report.title.substring(0, 42) + '...' : report.title
    const issues = `${colorize(`${report.warningCount}W`, 'yellow')}/${colorize(`${report.failCount}F`, 'red')}`

    console.log(`  ${score} [${grade}] ${title.padEnd(45)} ${issues}`)
  }

  console.log('')

  // Overall stats
  const avgScore = Math.round(reports.reduce((sum, r) => sum + r.overallScore, 0) / reports.length)
  const totalFails = reports.reduce((sum, r) => sum + r.failCount, 0)
  const totalWarnings = reports.reduce((sum, r) => sum + r.warningCount, 0)

  const avgColor = getScoreColor(avgScore)
  console.log(colorize('─'.repeat(80), 'cyan'))
  console.log(`Average Score: ${colorize(`${avgScore}%`, avgColor)}`)
  console.log(
    `Total Issues: ${colorize(`${totalWarnings} warnings`, 'yellow')}, ${colorize(`${totalFails} failures`, 'red')}`
  )
  console.log('')
}

function printHelp(): void {
  console.log(`
${colorize('SEO Analysis Tool', 'bold')}

Analyze blog posts for SEO best practices.

${colorize('Usage:', 'cyan')}
  pnpm seo                    Analyze all blog posts
  pnpm seo <slug>             Analyze a specific post
  pnpm seo --summary          Show summary table only
  pnpm seo --fails-only       Show only warnings and failures
  pnpm seo --json             Output results as JSON

${colorize('Options:', 'cyan')}
  -s, --summary      Show only the summary table
  -f, --fails-only   Hide passing checks
  -j, --json         Output as JSON (for CI/CD integration)
  -h, --help         Show this help message

${colorize('Examples:', 'cyan')}
  pnpm seo work-capacity-training-complete-guide
  pnpm seo --summary
  pnpm seo --fails-only --json > seo-report.json

${colorize('Available blog posts:', 'cyan')}
`)

  const slugs = getAllBlogSlugs()
  for (const slug of slugs) {
    console.log(`  - ${slug}`)
  }
  console.log('')
}

// ============================================================================
// Main Entry Point
// ============================================================================

function main(): void {
  const options = parseArgs()

  if (options.help) {
    printHelp()
    process.exit(0)
  }

  if (options.slug) {
    // Analyze single post
    const post = loadBlogPost(options.slug)

    if (!post) {
      console.error(colorize(`Error: Blog post "${options.slug}" not found.`, 'red'))
      console.log('\nAvailable posts:')
      getAllBlogSlugs().forEach((s) => console.log(`  - ${s}`))
      process.exit(1)
    }

    const report = analyzeBlogPost(post)

    if (options.json) {
      console.log(JSON.stringify(report, null, 2))
    } else {
      printColoredReport(report, options.failsOnly)
    }
  } else {
    // Analyze all posts
    const reports = analyzeAllBlogPosts()

    if (reports.length === 0) {
      console.error(colorize('No blog posts found in content/blog/', 'red'))
      process.exit(1)
    }

    if (options.json) {
      console.log(JSON.stringify(reports, null, 2))
    } else if (options.summaryOnly) {
      printColoredSummary(reports)
    } else {
      printColoredSummary(reports)
      console.log(colorize('\nDETAILED REPORTS', 'bold'))
      console.log('Run with a specific slug for detailed analysis:\n')
      console.log('  pnpm seo <slug>\n')
    }
  }

  // Exit with error if any failures
  if (!options.json) {
    const reports = options.slug
      ? [analyzeBlogPost(loadBlogPost(options.slug)!)]
      : analyzeAllBlogPosts()
    const hasFailures = reports.some((r) => r.failCount > 0)

    if (hasFailures) {
      console.log(colorize('⚠ Some posts have SEO failures that should be addressed.', 'yellow'))
    }
  }
}

main()
