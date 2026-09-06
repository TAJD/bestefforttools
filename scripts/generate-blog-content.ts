import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import matter from 'gray-matter'
import readingTime from 'reading-time'

import type { BlogPostMetadata } from '../lib/blog'

const contentDirectory = path.join(process.cwd(), 'content/blog')

function loadPost(fileName: string): BlogPostMetadata | null {
  const slug = fileName.replace(/\.(mdx|md)$/, '')
  const fileContents = fs.readFileSync(path.join(contentDirectory, fileName), 'utf8')
  const { data, content } = matter(fileContents)
  const stats = readingTime(content)

  return {
    slug,
    title: data.title ?? '',
    description: data.description ?? '',
    date: data.date || new Date().toISOString(),
    ...(data.updated ? { updated: data.updated } : {}),
    author: data.author ?? 'Iron Volume',
    category: data.category ?? 'Fitness',
    tags: data.tags ?? [],
    image: data.image || `/blog/${slug}/opengraph-image`,
    readingTime: stats.text,
    ...(Array.isArray(data.faqs) && data.faqs.length > 0 ? { faqs: data.faqs } : {}),
    ...(data.howTo && Array.isArray(data.howTo.steps) && data.howTo.steps.length > 0
      ? { howTo: data.howTo }
      : {}),
  }
}

const posts = fs.existsSync(contentDirectory)
  ? fs
      .readdirSync(contentDirectory)
      .filter((fileName) => fileName.endsWith('.mdx') || fileName.endsWith('.md'))
      .map(loadPost)
      .filter((post): post is BlogPostMetadata => post !== null)
  : []

const outPath = path.join(process.cwd(), 'lib', 'blogContent.generated.ts')
const contents = [
  "import type { BlogPostMetadata } from './blog'",
  '',
  `export const BLOG_POSTS: BlogPostMetadata[] = ${JSON.stringify(posts, null, 2)}`,
  '',
].join('\n')

fs.writeFileSync(outPath, contents)
execFileSync('npx', ['prettier', '--write', outPath], { stdio: 'inherit', shell: true })

console.log(`Wrote ${posts.length} blog posts to ${outPath}`)
