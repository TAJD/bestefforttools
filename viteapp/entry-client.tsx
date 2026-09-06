import { hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { loaders, matchRoute, normalizePath } from './clientRoutes'

const path = normalizePath(window.location.pathname)
const match = matchRoute(path)
const Component = match ? (await loaders[match.key]()).default : undefined

hydrateRoot(
  document.getElementById('root')!,
  <App path={path} Component={Component} params={match?.params} />
)
