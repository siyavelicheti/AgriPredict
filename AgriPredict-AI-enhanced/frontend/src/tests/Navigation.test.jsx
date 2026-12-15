import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import React from 'react'
import AppShell from '../components/layout/AppShell'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import { ThemeProvider } from '../context/ThemeContext'
import '../i18n'

describe('Navigation and Shell System', () => {
  it('renders Sidebar with core intelligence links and grouped sections', () => {
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Sidebar collapsed={false} setCollapsed={() => {}} />
        </MemoryRouter>
      </ThemeProvider>
    )

    // Group labels
    expect(screen.getByText('WORKSPACE')).toBeTruthy()
    expect(screen.getByText('INTELLIGENCE')).toBeTruthy()
    expect(screen.getByText('PLANNING')).toBeTruthy()
    expect(screen.getByText('SYSTEM')).toBeTruthy()

    // Nav items (localized strings from en.json)
    expect(screen.getByText('Dashboard')).toBeTruthy()
    expect(screen.getByText('Price Forecasting')).toBeTruthy()
    expect(screen.getByText('Crop Selection')).toBeTruthy()
    expect(screen.getByText('Market Comparison')).toBeTruthy()
    expect(screen.getByText('Weather Analysis')).toBeTruthy()
    expect(screen.getByText('Risk Analysis')).toBeTruthy()
    expect(screen.getByText('Profit Calculator')).toBeTruthy()
  })

  it('renders Header with breadcrumbs and mobile navigation toggle', () => {
    const onOpenMobileMenu = vi.fn()

    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/forecast']}>
          <Header onOpenMobileMenu={onOpenMobileMenu} />
        </MemoryRouter>
      </ThemeProvider>
    )

    // Check breadcrumb
    const forecastTitles = screen.getAllByText('Price Forecasting')
    expect(forecastTitles.length).toBeGreaterThan(0)

    // Mobile menu trigger button
    const mobileButton = screen.getByLabelText('Open mobile menu')
    expect(mobileButton).toBeTruthy()
    fireEvent.click(mobileButton)
    expect(onOpenMobileMenu).toHaveBeenCalled()
  })

  it('renders AppShell wrapping page content', () => {
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AppShell>
            <div data-testid="test-content">Dashboard Analytical Content</div>
          </AppShell>
        </MemoryRouter>
      </ThemeProvider>
    )

    expect(screen.getByTestId('test-content')).toBeTruthy()
  })
})
