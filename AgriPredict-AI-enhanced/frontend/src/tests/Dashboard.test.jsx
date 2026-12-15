import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import React from 'react'
import AppShell from '../components/layout/AppShell'
import DashboardPage from '../pages/DashboardPage'
import { ThemeProvider } from '../context/ThemeContext'
import '../i18n'

describe('Dashboard Page Render Test', () => {
  it('renders DashboardPage inside AppShell without crashing', async () => {
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AppShell>
            <DashboardPage />
          </AppShell>
        </MemoryRouter>
      </ThemeProvider>
    )

    const titles = screen.getAllByText('Dashboard')
    expect(titles.length).toBeGreaterThan(0)
    expect(screen.getByText('10 Core Commodity Groups')).toBeTruthy()
  })
})
