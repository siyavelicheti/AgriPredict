import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import App from '../App'

describe('App Smoke Test', () => {
  it('renders the application with brand and demo mode warning', () => {
    render(<App />)

    // Check brand name
    const brandElements = screen.getAllByText(/AgriPredict AI/i)
    expect(brandElements.length).toBeGreaterThan(0)

    // Check demo disclaimer banner (in header, landing page, and/or footer)
    const disclaimers = screen.getAllByText(/Synthetic Data \/ Demo Mode/i)
    expect(disclaimers.length).toBeGreaterThan(0)
  })

  it('renders core navigation options and hero links', () => {
    render(<App />)

    const dashboardLinks = screen.getAllByRole('link', { name: /Dashboard/i })
    expect(dashboardLinks.length).toBeGreaterThan(0)

    const forecastLinks = screen.getAllByRole('link', { name: /Forecast/i })
    expect(forecastLinks.length).toBeGreaterThan(0)
  })
})
