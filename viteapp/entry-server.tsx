import { renderToString } from 'react-dom/server'
import { App } from './App'
import { getSEOTags } from '@/lib/seo'
import { matchRoute } from './routes'
import { renderHeadTags } from './seoHead'

export { getAllRoutes } from './routes'
export { pageSources, pageDailyData } from './clientRoutes'

export async function render(path: string): Promise<string> {
  const route = matchRoute(path)
  const Component = route ? (await route.load(route.params)).default : undefined
  return renderToString(<App path={path} Component={Component} params={route?.params} />)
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
