import { hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { normalizePath } from './routes'

hydrateRoot(
  document.getElementById('root')!,
  <App path={normalizePath(window.location.pathname)} />
)
