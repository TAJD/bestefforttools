import { matchRoute } from './routes'

export function App({ path }: { path: string }) {
  const route = matchRoute(path)
  if (!route) {
    return (
      <main>
        <h1>404</h1>
      </main>
    )
  }
  const { Component, params } = route
  return <Component params={params} />
}
