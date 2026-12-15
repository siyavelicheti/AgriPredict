import React from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

/** Keeps unexpected rendering failures recoverable without exposing internals. */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    // Keep diagnostics in the developer console; never render stack traces to users.
    console.error('AgriPredict AI rendering error:', error, errorInfo)
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          role="alert"
          className="min-h-screen bg-neutral-50 flex items-center justify-center p-6 dark:bg-neutral-950"
        >
          <section className="max-w-md w-full bg-white rounded-2xl border border-border p-8 shadow-modal text-center space-y-5 dark:bg-neutral-900">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto dark:bg-red-950/50 dark:text-red-400">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Something went wrong
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                AgriPredict could not display this view. Refresh the page to try again.
                Your saved browser preferences will be kept.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg text-sm font-semibold bg-black text-white hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-black transition-colors dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Refresh application</span>
            </button>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
