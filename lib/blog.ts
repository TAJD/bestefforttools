import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

import { PostData } from '@/types/blog'

export async function getAllPosts(): Promise<PostData[]> {
  const postsDirectory = path.join(process.cwd(), 'posts')
  const filenames = fs.readdirSync(postsDirectory)
  const posts: PostData[] = filenames
    .filter((filename) => filename.endsWith('.md'))
    .map((filename) => {
      const slug = filename.replace(/\.md$/, '')
      const filePath = path.join(postsDirectory, filename)
      const fileContents = fs.readFileSync(filePath, 'utf8')
      const { data } = matter(fileContents)
      return {
        slug,
        title: data.title || slug,
        excerpt: data.excerpt || 'No excerpt available.',
        date: data.date || '1970-01-01',
        summary: data.summary || '',
      }
    })
  posts.sort(
    (a, b) =>
      new Date(b.date || '1970-01-01').getTime() - new Date(a.date || '1970-01-01').getTime()
  )
  return posts
}
