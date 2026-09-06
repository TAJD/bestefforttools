const OG_IMAGE_PATTERN = /^\/blog\/[^/]+\/opengraph-image$/

/**
 * `post.image` falls back to Next's extensionless dynamic OG route
 * (`/blog/:slug/opengraph-image`), which Next serves directly but Vite's
 * static build only has as `opengraph-image.png` on disk.
 */
export function resolveBlogImageSrc(image: string | undefined): string | undefined {
  if (image && OG_IMAGE_PATTERN.test(image)) return `${image}.png`
  return image
}

export function resolveBlogThumbnailSrc(image: string | undefined): string | undefined {
  if (image && OG_IMAGE_PATTERN.test(image)) {
    return image.replace(/opengraph-image$/, 'thumbnail.png')
  }
  return image
}
