import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import React from 'react'
import App from '../App'

describe('App Route Navigation Test', () => {
  it('navigates to /dashboard and renders AppShell and DashboardPage', async () => {
    window.history.pushState({}, 'Dashboard', '/dashboard')
    render(<App />)

    await waitFor(() => {
      const titles = screen.getAllByText('Dashboard')
      expect(titles.length).toBeGreaterThan(0)
    })
  })

  it('navigates to /profit and renders ProfitPage', async () => {
    window.history.pushState({}, 'Profit', '/profit')
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/Total Production/i)).toBeTruthy()
    })
  })

  it('navigates to /risk and renders RiskPage without errors', async () => {
    window.history.pushState({}, 'Risk', '/risk')
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/Volatility Assessment/i)).toBeTruthy()
      expect(screen.getByText(/Mean Price/i)).toBeTruthy()
    })
  })

  it('navigates to /model-performance and renders ModelPerformancePage without errors', async () => {
    window.history.pushState({}, 'Model Performance', '/model-performance')
    render(<App />)

    await waitFor(() => {
      const titles = screen.getAllByText(/Random Forest Regressor/i)
      expect(titles.length).toBeGreaterThan(0)
      expect(screen.getByText(/Horizon Model Holdout Evaluation/i)).toBeTruthy()
    })
  })

  it('navigates to /weather and renders WeatherPage without errors', async () => {
    window.history.pushState({}, 'Weather', '/weather')
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/Regional Soil Analysis/i)).toBeTruthy()
      expect(screen.getByText(/Daily Mean/i)).toBeTruthy()
    })
  })
})
