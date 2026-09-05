import type { ComponentType } from 'react'

const modules = import.meta.glob('/content/blog/*.mdx', { eager: true }) as Record<
  string,
  { default: ComponentType }
>

const postsBySlug = new Map<string, ComponentType>(
  Object.entries(modules).map(([filePath, mod]) => {
    const slug = filePath.replace('/content/blog/', '').replace(/\.mdx$/, '')
    return [slug, mod.default]
  })
)

export function getMDXPostComponent(slug: string): ComponentType | undefined {
  return postsBySlug.get(slug)
}
