import { renderToString } from 'react-dom/server'
import { App } from './App'
import { getSEOTags } from '@/lib/seo'
import { renderHeadTags } from './seoHead'

export { getAllRoutes } from './routes'

export function render(path: string): string {
  return renderToString(<App path={path} />)
}

export function renderNotFound(): { html: string; head: string } {
  return {
    html: renderToString(<App path="/__not-found__" />),
    head: renderHeadTags(
      getSEOTags({
        title: 'Page Not Found | Iron Volume',
        robots: { index: false, follow: false },
      })
    ),
  }
}
