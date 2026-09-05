import { MDXProvider } from '@mdx-js/react'
import { useMDXComponents } from '@/mdx-components'
import { matchRoute } from './routes'

export function App({ path }: { path: string }) {
  const components = useMDXComponents({})
  const route = matchRoute(path)
  if (!route) {
    return (
      <main>
        <h1>404</h1>
      </main>
    )
  }
  const { Component, params } = route
  return (
    <MDXProvider components={components}>
      <Component params={params} />
    </MDXProvider>
  )
}
