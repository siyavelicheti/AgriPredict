import React, { useState, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Sliders, RefreshCw, Calculator, TrendingUp } from 'lucide-react'
import { analyticsApi } from '../services/api'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import { cn } from '../utils'

// Pure client-side calculations matching backend formulas as instant fallback
function computeLocalProfit(acres, pricePerQuintal, yieldPerAcre, costPerAcre) {
  const a = Math.max(0.1, parseFloat(acres) || 1.0)
  const p = Math.max(0, parseFloat(pricePerQuintal) || 0)
  const y = Math.max(0.1, parseFloat(yieldPerAcre) || 1.0)
  const c = Math.max(0, parseFloat(costPerAcre) || 0)

  const production_quintals = Math.round(a * y * 100) / 100
  const revenue = Math.round(production_quintals * p * 100) / 100
  const total_expense = Math.round(a * c * 100) / 100
  const net_profit = Math.round((revenue - total_expense) * 100) / 100
  const net_profit_per_acre = Math.round((net_profit / a) * 100) / 100
  const roi_pct = total_expense > 0 ? Math.round(((net_profit / total_expense) * 100) * 100) / 100 : 0
  const break_even_price = production_quintals > 0 ? Math.round((total_expense / production_quintals) * 100) / 100 : 0

  return {
    acres: a,
    price_per_quintal: p,
    yield_per_acre: y,
    cost_per_acre: c,
    production_quintals,
    revenue,
    total_expense,
    net_profit,
    net_profit_per_acre,
    roi_pct,
    break_even_price
  }
}

function computeLocalScenario(acres, basePrice, baseYield, baseCost, priceShift, yieldShift, costShift, weatherScenario) {
  const baseline = computeLocalProfit(acres, basePrice, baseYield, baseCost)

  let weatherYieldMult = 1.0
  let weatherCostMult = 1.0
  if (weatherScenario === 'Drought') {
    weatherYieldMult = 0.80
    weatherCostMult = 1.10
  } else if (weatherScenario === 'Excess Rainfall') {
    weatherYieldMult = 0.88
    weatherCostMult = 1.15
  } else if (weatherScenario === 'Ideal Conditions') {
    weatherYieldMult = 1.12
    weatherCostMult = 0.95
  }

  const adjPrice = Math.max(0, Math.round(basePrice * (1 + priceShift / 100) * 100) / 100)
  const adjYield = Math.max(0.1, Math.round(baseYield * (1 + yieldShift / 100) * weatherYieldMult * 100) / 100)
  const adjCost = Math.max(0, Math.round(baseCost * (1 + costShift / 100) * weatherCostMult * 100) / 100)

  const adjusted = computeLocalProfit(acres, adjPrice, adjYield, adjCost)
  const profitDiff = Math.round((adjusted.net_profit - baseline.net_profit) * 100) / 100
  const roiDiff = Math.round(((adjusted.roi_pct || 0) - (baseline.roi_pct || 0)) * 100) / 100

  return {
    baseline,
    adjusted,
    deltas: {
      profit_difference: profitDiff,
      roi_difference_pct: roiDiff,
      price_change_pct: priceShift,
      yield_change_pct: yieldShift,
      cost_change_pct: costShift,
      weather_scenario: weatherScenario
    }
  }
}

const WEATHER_OPTIONS = [
  { id: 'Normal', label: 'Normal Climate' },
  { id: 'Drought', label: 'Drought Event (-20% yield)' },
  { id: 'Excess Rainfall', label: 'Heavy Monsoon / Flooding' },
  { id: 'Ideal Conditions', label: 'Ideal Agro-Conditions (+12% yield)' },
]

export default function ProfitPage() {
  const { t } = useTranslation()

  // Base Cultivation Inputs
  const [acres, setAcres] = useState(5.0)
  const [pricePerQuintal, setPricePerQuintal] = useState(2500.0)
  const [yieldPerAcre, setYieldPerAcre] = useState(20.0)
  const [costPerAcre, setCostPerAcre] = useState(25000.0)

  // What-If Sensitivity Sliders
  const [priceShift, setPriceShift] = useState(0) // -40% to +40%
  const [yieldShift, setYieldShift] = useState(0) // -40% to +40%
  const [costShift, setCostShift] = useState(0) // -40% to +40%
  const [weatherScenario, setWeatherScenario] = useState('Normal')

  const [loading, setLoading] = useState(false)
  const [profitResult, setProfitResult] = useState(() => computeLocalProfit(5.0, 2500.0, 20.0, 25000.0))
  const [scenarioResult, setScenarioResult] = useState(() =>
    computeLocalScenario(5.0, 2500.0, 20.0, 25000.0, 0, 0, 0, 'Normal')
  )

  const calculate = useCallback(async () => {
    const a = parseFloat(acres) || 1.0
    const p = parseFloat(pricePerQuintal) || 0.0
    const y = parseFloat(yieldPerAcre) || 1.0
    const c = parseFloat(costPerAcre) || 0.0

    // Compute client-side immediately for zero-latency UI responsiveness
    const localProfit = computeLocalProfit(a, p, y, c)
    const localScenario = computeLocalScenario(a, p, y, c, priceShift, yieldShift, costShift, weatherScenario)
    setProfitResult(localProfit)
    setScenarioResult(localScenario)

    // Attempt backend sync
    setLoading(true)
    try {
      const pRes = await analyticsApi.calculateProfit({
        acres: a,
        price_per_quintal: p,
        yield_per_acre: y,
        cost_per_acre: c,
      })
      if (pRes.data) {
        setProfitResult(pRes.data)
      }

      const sRes = await analyticsApi.simulateScenario({
        acres: a,
        base_price: p,
        base_yield: y,
        base_cost: c,
        price_change_pct: parseFloat(priceShift),
        yield_change_pct: parseFloat(yieldShift),
        cost_change_pct: parseFloat(costShift),
        weather_scenario: weatherScenario,
      })
      if (sRes.data) {
        setScenarioResult(sRes.data)
      }
    } catch {
      // Backend is offline or starting; local calculation remains fully functional
    } finally {
      setLoading(false)
    }
  }, [acres, pricePerQuintal, yieldPerAcre, costPerAcre, priceShift, yieldShift, costShift, weatherScenario])

  useEffect(() => {
    calculate()
  }, [calculate])

  const handleResetSliders = () => {
    setPriceShift(0)
    setYieldShift(0)
    setCostShift(0)
    setWeatherScenario('Normal')
  }

  // Extract values with resilient fallbacks
  const production = profitResult?.production_quintals ?? (parseFloat(acres) * parseFloat(yieldPerAcre))
  const revenue = profitResult?.revenue ?? (production * parseFloat(pricePerQuintal))
  const totalExpense = profitResult?.total_expense ?? (parseFloat(acres) * parseFloat(costPerAcre))
  const netProfit = profitResult?.net_profit ?? (revenue - totalExpense)
  const netProfitPerAcre = profitResult?.net_profit_per_acre ?? (acres > 0 ? netProfit / acres : 0)
  const roiPct = profitResult?.roi_pct ?? (totalExpense > 0 ? (netProfit / totalExpense) * 100 : 0)
  const breakEven = profitResult?.break_even_price ?? (production > 0 ? totalExpense / production : 0)

  // Scenario deltas
  const adjusted = scenarioResult?.adjusted || {}
  const deltas = scenarioResult?.deltas || {}
  const adjPrice = adjusted.price_per_quintal ?? pricePerQuintal
  const adjYield = adjusted.yield_per_acre ?? yieldPerAcre
  const scenarioNetProfit = adjusted.net_profit ?? netProfit
  const scenarioRoi = adjusted.roi_pct ?? roiPct
  const profitDiff = deltas.profit_difference ?? (scenarioNetProfit - netProfit)

  return (
    <div className={cn('space-y-8 transition-opacity duration-200', loading && 'opacity-90')}>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {t('nav.profit')} & Scenarios
            </h1>
            <Badge variant="outline">Financial Simulator</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Calculate gross realization, cultivation costs, net margins, and stress-test profitability against price drops and weather events.
          </p>
        </div>

        <Button onClick={handleResetSliders} variant="secondary" size="sm">
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          <span>Reset Scenarios</span>
        </Button>
      </div>

      {/* Input Parameters & Executive Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 1 Col: Financial Input Parameters */}
        <Card>
          <CardHeader className="pb-3 border-b border-border/60">
            <div className="flex items-center justify-between">
              <CardTitle>Baseline Cultivation Inputs</CardTitle>
              <Calculator className="w-4 h-4 text-neutral-400" />
            </div>
            <CardDescription>Enter land size, expected yield, costs, and selling price.</CardDescription>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Cultivated Land (Acres)</label>
              <Input
                type="number"
                min="0.5"
                step="0.5"
                value={acres}
                onChange={(e) => setAcres(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Expected Price (₹ / quintal)</label>
              <Input
                type="number"
                min="100"
                step="50"
                value={pricePerQuintal}
                onChange={(e) => setPricePerQuintal(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Estimated Yield (quintals / acre)</label>
              <Input
                type="number"
                min="1"
                step="0.5"
                value={yieldPerAcre}
                onChange={(e) => setYieldPerAcre(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Cultivation Expenses (₹ / acre)</label>
              <Input
                type="number"
                min="0"
                step="500"
                value={costPerAcre}
                onChange={(e) => setCostPerAcre(e.target.value)}
              />
              <span className="text-[11px] text-muted-foreground block">
                Includes seeds, fertilizer, labor, irrigation & farm transit.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Right 2 Cols: Financial Output Matrix */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4 sm:p-5">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Total Production
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono mt-1">
                  {production.toLocaleString()}
                  <span className="text-xs font-normal text-muted-foreground ml-1">quintals</span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  ({acres} acres &times; {yieldPerAcre} q/ac)
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 sm:p-5">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Gross Revenue
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono mt-1">
                  ₹{Math.round(revenue).toLocaleString()}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  (Total estimated sales)
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 sm:p-5">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Cultivation Cost
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono mt-1">
                  ₹{Math.round(totalExpense).toLocaleString()}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  (₹{parseFloat(costPerAcre || 0).toLocaleString()}/acre)
                </span>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-4 sm:p-5">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Net Profit Margin
                </span>
                <div
                  className={cn(
                    'text-2xl sm:text-3xl font-extrabold font-mono mt-1',
                    netProfit >= 0 ? 'text-foreground' : 'text-destructive'
                  )}
                >
                  ₹{Math.round(netProfit).toLocaleString()}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  ₹{Math.round(netProfitPerAcre).toLocaleString()}/acre
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 sm:p-5">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Return on Investment
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono mt-1">
                  {roiPct}%
                </div>
                <span className="text-[11px] text-muted-foreground">
                  (Net Margin / Total Cost)
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 sm:p-5">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Break-Even Selling Price
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono mt-1">
                  ₹{breakEven}
                  <span className="text-xs font-normal text-muted-foreground ml-1">/ quintal</span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  (Cost recovery threshold)
                </span>
              </CardContent>
            </Card>
          </div>

          {/* Interactive What-If Scenarios Panel */}
          <Card>
            <CardHeader className="pb-3 border-b border-border/60">
              <div className="flex items-center justify-between">
                <CardTitle>What-If Sensitivity & Stress Test</CardTitle>
                <Sliders className="w-4 h-4 text-neutral-400" />
              </div>
              <CardDescription>
                Simulate market price shocks, unexpected yield losses, and input cost increases.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Sliders Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Price Shift:</span>
                    <span className="font-mono">{priceShift > 0 ? `+${priceShift}` : priceShift}%</span>
                  </div>
                  <input
                    type="range"
                    min="-40"
                    max="40"
                    step="5"
                    value={priceShift}
                    onChange={(e) => setPriceShift(parseInt(e.target.value, 10))}
                    className="w-full accent-black cursor-pointer"
                  />
                  <span className="text-[11px] text-muted-foreground">Simulate price surge or market glut</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Yield Shift:</span>
                    <span className="font-mono">{yieldShift > 0 ? `+${yieldShift}` : yieldShift}%</span>
                  </div>
                  <input
                    type="range"
                    min="-40"
                    max="40"
                    step="5"
                    value={yieldShift}
                    onChange={(e) => setYieldShift(parseInt(e.target.value, 10))}
                    className="w-full accent-black cursor-pointer"
                  />
                  <span className="text-[11px] text-muted-foreground">Pest infestation / bumper harvest</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Cost Shift:</span>
                    <span className="font-mono">{costShift > 0 ? `+${costShift}` : costShift}%</span>
                  </div>
                  <input
                    type="range"
                    min="-40"
                    max="40"
                    step="5"
                    value={costShift}
                    onChange={(e) => setCostShift(parseInt(e.target.value, 10))}
                    className="w-full accent-black cursor-pointer"
                  />
                  <span className="text-[11px] text-muted-foreground">Fertilizer or labor cost inflation</span>
                </div>
              </div>

              {/* Weather Scenario Buttons */}
              <div className="space-y-2 pt-2 border-t border-border/60">
                <label className="text-xs font-semibold text-foreground">Weather Scenario Event</label>
                <div className="flex flex-wrap gap-2">
                  {WEATHER_OPTIONS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setWeatherScenario(w.id)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
                        weatherScenario === w.id
                          ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-2xs'
                          : 'bg-white text-foreground border-border hover:bg-neutral-50 dark:bg-neutral-900 dark:border-neutral-800'
                      )}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scenario Comparison Delta */}
              <div className="p-4 rounded-xl border border-border bg-neutral-50 dark:bg-neutral-900/60 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Scenario Condition: {weatherScenario}</span>
                  </span>
                  <Badge variant={profitDiff >= 0 ? 'positive' : 'warning'}>
                    Net Profit Delta: {profitDiff >= 0 ? '+' : ''}₹{Math.round(profitDiff).toLocaleString()}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono pt-1">
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Adjusted Price:</span>
                    <strong className="text-foreground">₹{adjPrice}/q</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Adjusted Yield:</span>
                    <strong className="text-foreground">{adjYield} q/ac</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Scenario Profit:</span>
                    <strong className={scenarioNetProfit >= 0 ? 'text-foreground' : 'text-destructive'}>
                      ₹{Math.round(scenarioNetProfit).toLocaleString()}
                    </strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Scenario ROI:</span>
                    <strong className="text-foreground">{scenarioRoi}%</strong>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
