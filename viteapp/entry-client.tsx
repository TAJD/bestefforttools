import { hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { AppErrorBoundary } from './components/AppErrorBoundary'
import { loaders, matchRoute, normalizePath } from './clientRoutes'
import { reloadOnPreloadError } from './reloadOnPreloadError'

reloadOnPreloadError()

const root = document.getElementById('root')!
const path = normalizePath(window.location.pathname)
const match = root.hasAttribute('data-not-found') ? undefined : matchRoute(path)
const Component = match ? (await loaders[match.key](match.params)).default : undefined

hydrateRoot(
  root,
  <AppErrorBoundary>
    <App path={path} Component={Component} params={match?.params} />
  </AppErrorBoundary>
)
