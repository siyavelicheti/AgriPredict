import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import StatusIndicator from '../components/shared/StatusIndicator'
import DemoDisclaimer from '../components/shared/DemoDisclaimer'
import ProfitPage from '../pages/ProfitPage'
import '../i18n'

describe('Design System UI Components', () => {
  it('renders primary and secondary Button correctly', () => {
    const { rerender } = render(<Button variant="primary">Primary Action</Button>)
    const primaryBtn = screen.getByRole('button', { name: /Primary Action/i })
    expect(primaryBtn).toBeTruthy()
    expect(primaryBtn.className).toContain('bg-black')

    rerender(<Button variant="secondary">Secondary Action</Button>)
    const secBtn = screen.getByRole('button', { name: /Secondary Action/i })
    expect(secBtn).toBeTruthy()
    expect(secBtn.className).toContain('bg-white')
  })

  it('renders Card with header and content', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Forecast Card</CardTitle>
          <CardDescription>Estimated mandi prices</CardDescription>
        </CardHeader>
        <CardContent>Content Body</CardContent>
      </Card>
    )

    expect(screen.getByText('Forecast Card')).toBeTruthy()
    expect(screen.getByText('Estimated mandi prices')).toBeTruthy()
    expect(screen.getByText('Content Body')).toBeTruthy()
  })

  it('renders Badge with variants', () => {
    const { rerender } = render(<Badge variant="positive">High Margin</Badge>)
    expect(screen.getByText('High Margin')).toBeTruthy()

    rerender(<Badge variant="warning">Moderate Volatility</Badge>)
    expect(screen.getByText('Moderate Volatility')).toBeTruthy()
  })

  it('renders StatusIndicator and DemoDisclaimer badge', () => {
    render(
      <div>
        <StatusIndicator />
        <DemoDisclaimer />
      </div>
    )

    const disclaimers = screen.getAllByText(/synthetic/i)
    expect(disclaimers.length).toBeGreaterThan(0)
  })

  it('renders ProfitPage calculations without errors', () => {
    render(<ProfitPage />)
    expect(screen.getByText(/Total Production/i)).toBeTruthy()
    expect(screen.getByText(/Gross Revenue/i)).toBeTruthy()
    expect(screen.getByText(/What-If Sensitivity/i)).toBeTruthy()
  })
})
