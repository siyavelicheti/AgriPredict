import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import AppShell from './components/layout/AppShell'
import ErrorBoundary from './components/common/ErrorBoundary'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import './i18n'

// Lazy-loaded analytical views for optimal bundle splitting
const ForecastPage = lazy(() => import('./pages/ForecastPage'))
const RecommendationsPage = lazy(() => import('./pages/RecommendationsPage'))
const ProfitPage = lazy(() => import('./pages/ProfitPage'))
const MarketsPage = lazy(() => import('./pages/MarketsPage'))
const WeatherPage = lazy(() => import('./pages/WeatherPage'))
const RiskPage = lazy(() => import('./pages/RiskPage'))
const ModelPerformancePage = lazy(() => import('./pages/ModelPerformancePage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function PageFallback() {
  return (
    <div className="flex h-64 w-full flex-col items-center justify-center gap-3">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-neutral-200 border-t-black dark:border-neutral-800 dark:border-t-white" />
      <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
        Loading View...
      </span>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Standalone Marketing Landing Page */}
              <Route path="/" element={<LandingPage />} />

              {/* Analytical Workspace with AppShell */}
              <Route
                path="/dashboard"
                element={
                  <AppShell>
                    <DashboardPage />
                  </AppShell>
                }
              />
              <Route
                path="/forecast"
                element={
                  <AppShell>
                    <ForecastPage />
                  </AppShell>
                }
              />
              <Route
                path="/recommendations"
                element={
                  <AppShell>
                    <RecommendationsPage />
                  </AppShell>
                }
              />
              <Route
                path="/profit"
                element={
                  <AppShell>
                    <ProfitPage />
                  </AppShell>
                }
              />
              <Route
                path="/scenarios"
                element={
                  <AppShell>
                    <ProfitPage />
                  </AppShell>
                }
              />
              <Route
                path="/markets"
                element={
                  <AppShell>
                    <MarketsPage />
                  </AppShell>
                }
              />
              <Route
                path="/weather"
                element={
                  <AppShell>
                    <WeatherPage />
                  </AppShell>
                }
              />
              <Route
                path="/risk"
                element={
                  <AppShell>
                    <RiskPage />
                  </AppShell>
                }
              />
              <Route
                path="/model-performance"
                element={
                  <AppShell>
                    <ModelPerformancePage />
                  </AppShell>
                }
              />
              <Route
                path="/reports"
                element={
                  <AppShell>
                    <ReportsPage />
                  </AppShell>
                }
              />
              <Route
                path="/settings"
                element={
                  <AppShell>
                    <SettingsPage />
                  </AppShell>
                }
              />
              <Route
                path="*"
                element={
                  <AppShell>
                    <NotFoundPage />
                  </AppShell>
                }
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
