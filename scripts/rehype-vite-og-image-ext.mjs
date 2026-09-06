import { visit } from 'unist-util-visit'

const OG_IMAGE_PATTERN = /^\/blog\/[^/]+\/opengraph-image$/

export function rehypeViteOgImageExt() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName === 'img' && OG_IMAGE_PATTERN.test(node.properties?.src ?? '')) {
        node.properties.src = `${node.properties.src}.png`
        node.properties.width ??= 1200
        node.properties.height ??= 630
        node.properties.fetchpriority ??= 'high'
        node.properties.decoding ??= 'async'
      }
    })
  }
}
