import { describe, it, expect } from 'vitest'
import { getAllCategories, getAllTags, getPostsByTag, getPostsByCategory } from './blog'
import { slugify } from './slugify'

describe('IV-260: tag/category casing variants never hide posts', () => {
  it('getAllTags and getAllCategories have one label per slug', () => {
    for (const list of [getAllTags(), getAllCategories()]) {
      const slugs = list.map(slugify)
      expect(new Set(slugs).size).toBe(slugs.length)
    }
  })

  it('the KB pentathlon post appears on the hyrox tag page', () => {
    const hyrox = getAllTags().find((t) => slugify(t) === 'hyrox')!
    const slugs = getPostsByTag(hyrox).map((p) => p.slug)
    expect(slugs).toContain('april-2026-programming-kb-pentathlon-hyrox')
  })

  it('tag and category lookups match by slug, not exact casing', () => {
    const hyroxPosts = getPostsByTag('HYROX').map((p) => p.slug)
    expect(getPostsByTag('hyrox').map((p) => p.slug)).toEqual(hyroxPosts)
    const [category] = getAllCategories()
    expect(getPostsByCategory(category.toLowerCase())).toEqual(getPostsByCategory(category))
  })
})
