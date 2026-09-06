import type { ComponentType } from 'react'

const modules = import.meta.glob('/content/blog/*.mdx') as Record<
  string,
  () => Promise<{ default: ComponentType }>
>

const loaded = new Map<string, ComponentType>()

export async function preloadMDXPost(slug: string): Promise<void> {
  if (loaded.has(slug)) return
  const load = modules[`/content/blog/${slug}.mdx`]
  if (!load) return
  loaded.set(slug, (await load()).default)
}

export function getMDXPostComponent(slug: string): ComponentType | undefined {
  return loaded.get(slug)
}
