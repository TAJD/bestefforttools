import { hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { AppErrorBoundary } from './components/AppErrorBoundary'
import { SignalReady } from './components/SignalReady'
import { loaders, matchRoute, normalizePath } from './clientRoutes'
import { reloadOnPreloadError } from './reloadOnPreloadError'

reloadOnPreloadError()

const root = document.getElementById('root')!
const path = normalizePath(window.location.pathname)
const match = root.hasAttribute('data-not-found') ? undefined : matchRoute(path)
const page = match
  ? await loaders[match.key](match.params).catch((error: unknown) => {
      window.__appReady?.(false)
      throw error
    })
  : undefined
const Component = page?.default

hydrateRoot(
  root,
  <SignalReady>
    <AppErrorBoundary>
      <App path={path} Component={Component} params={match?.params} />
    </AppErrorBoundary>
  </SignalReady>
)
