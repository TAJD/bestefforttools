import { renderToString } from 'react-dom/server'
import { App } from './App'

export { getAllRoutes } from './routes'

export function render(path: string): string {
  return renderToString(<App path={path} />)
}
