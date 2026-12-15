import React from 'react'
import { Link } from 'react-router-dom'
import { HelpCircle, ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="container mx-auto px-4 py-20 max-w-md text-center space-y-4">
      <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center text-muted-foreground">
        <HelpCircle className="w-6 h-6" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">404</h1>
      <p className="text-sm text-muted-foreground">The page you requested was not found.</p>
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  )
}
