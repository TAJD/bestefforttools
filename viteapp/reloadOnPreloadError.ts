const KEY = 'chunk-reload-at'
const MIN_GAP_MS = 5 * 60 * 1000

export function reloadOnPreloadError(reload = () => window.location.reload()) {
  const onError = () => {
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY)) < MIN_GAP_MS) return
      sessionStorage.setItem(KEY, String(Date.now()))
    } catch {
      return
    }
    reload()
  }
  window.addEventListener('vite:preloadError', onError)
  return () => window.removeEventListener('vite:preloadError', onError)
}
