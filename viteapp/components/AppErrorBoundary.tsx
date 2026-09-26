import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled render error', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <main role="alert" className="mx-auto max-w-xl p-6 text-fg">
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2">This page hit an unexpected error. Reloading usually fixes it.</p>
        <p className="mt-4 flex gap-4">
          <button type="button" className="underline" onClick={() => window.location.reload()}>
            Reload
          </button>
          <a href="/" className="underline">
            Home
          </a>
        </p>
      </main>
    )
  }
}
