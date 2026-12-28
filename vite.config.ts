import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import remarkGfm from 'remark-gfm'
import remarkFrontmatter from 'remark-frontmatter'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { rehypeViteOgImageExt } from './scripts/rehype-vite-og-image-ext.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    {
      name: 'inline-early-tap',
      transformIndexHtml: () => [
        {
          tag: 'script',
          children: fs.readFileSync(path.resolve(__dirname, 'viteapp/earlyTap.js'), 'utf8'),
          injectTo: 'head',
        },
      ],
    },
    mdx({
      remarkPlugins: [remarkGfm, remarkFrontmatter],
      rehypePlugins: [rehypeSlug, rehypeAutolinkHeadings, rehypeViteOgImageExt],
      providerImportSource: '@mdx-js/react',
    }),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
  define: {
    'process.env.NEXT_PUBLIC_FEEDBACK_ENDPOINT': JSON.stringify(
      process.env.NEXT_PUBLIC_FEEDBACK_ENDPOINT ?? ''
    ),
    'process.env.NEXT_PUBLIC_FEEDBACK_TOKEN': JSON.stringify(
      process.env.NEXT_PUBLIC_FEEDBACK_TOKEN ?? ''
    ),
    'process.env.NEXT_PUBLIC_COMMIT_SHA': JSON.stringify(
      process.env.NEXT_PUBLIC_COMMIT_SHA ?? process.env.WORKERS_CI_COMMIT_SHA ?? ''
    ),
  },
  build: {
    outDir: 'dist',
  },
})
