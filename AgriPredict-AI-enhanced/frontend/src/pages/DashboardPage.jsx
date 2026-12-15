import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  TrendingUp,
  TrendingDown,
  ArrowRight,
  RefreshCw,
  Sparkles,
  MapPin,
  ChevronRight,
  AlertCircle
} from 'lucide-react'
import { analyticsApi, marketsApi } from '../services/api'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import AnimatedNumber from '../components/shared/AnimatedNumber'

const DEFAULT_MARKETS = [
  { id: 1, name: 'Ahmedabad APMC', state: 'Gujarat', district: 'Ahmedabad' },
  { id: 2, name: 'Surat APMC', state: 'Gujarat', district: 'Surat' },
  { id: 3, name: 'Rajkot APMC', state: 'Gujarat', district: 'Rajkot' },
  { id: 4, name: 'Guntur APMC', state: 'Andhra Pradesh', district: 'Guntur' },
  { id: 5, name: 'Kurnool APMC', state: 'Andhra Pradesh', district: 'Kurnool' },
]

const DEFAULT_DASHBOARD_DATA = {
  summary: {
    total_crops: 10,
    total_markets: 20,
    total_observations: 146000,
    active_market: { id: 1, name: 'Ahmedabad APMC', state: 'Gujarat' },
    data_mode: 'synthetic',
  },
  recent_price_trends: [
    { crop_id: 1, crop_name: 'Rice (Paddy)', latest_price: 2380, change: 30, pct_change: 1.3, sparkline: [2350, 2360, 2380] },
    { crop_id: 2, crop_name: 'Wheat', latest_price: 2620, change: 20, pct_change: 0.8, sparkline: [2600, 2610, 2620] },
    { crop_id: 5, crop_name: 'Tomato', latest_price: 3150, change: 50, pct_change: 1.6, sparkline: [3100, 3120, 3150] },
  ],
  top_crops: [
    { crop_id: 1, crop_name: 'Rice (Paddy)', score: 84.5, expected_net_profit_per_acre: 32500 },
    { crop_id: 4, crop_name: 'Cotton', score: 81.2, expected_net_profit_per_acre: 38200 },
    { crop_id: 5, crop_name: 'Tomato', score: 79.8, expected_net_profit_per_acre: 45000 },
  ],
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dashboardData, setDashboardData] = useState(DEFAULT_DASHBOARD_DATA)
  const [markets, setMarkets] = useState(DEFAULT_MARKETS)
  const [selectedMarketId, setSelectedMarketId] = useState(1)

  const fetchDashboard = useCallback(async (marketId) => {
    setLoading(true)
    setError(null)
    try {
      const data = await analyticsApi.getDashboard(marketId)
      if (data && typeof data === 'object') {
        setDashboardData(data)
      }
    } catch (err) {
      setError(err.message || 'Backend server is in standby mode. Displaying benchmark baseline data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let mounted = true
    marketsApi
      .list()
      .then((mList) => {
        if (mounted && Array.isArray(mList) && mList.length > 0) {
          setMarkets(mList)
          if (!selectedMarketId) {
            setSelectedMarketId(mList[0].id)
          }
        }
      })
      .catch(() => {
        // Keep default markets
      })

    fetchDashboard(selectedMarketId)
    return () => {
      mounted = false
    }
  }, [selectedMarketId, fetchDashboard])

  const handleMarketChange = (e) => {
    const mId = parseInt(e.target.value, 10)
    setSelectedMarketId(mId)
  }

  // Safe accessors with fallback
  const summary = dashboardData?.summary || DEFAULT_DASHBOARD_DATA.summary
  const trends = dashboardData?.recent_price_trends || DEFAULT_DASHBOARD_DATA.recent_price_trends
  const topCrops = dashboardData?.top_crops || DEFAULT_DASHBOARD_DATA.top_crops
  const activeMarket = summary?.active_market || markets.find((m) => m.id === selectedMarketId) || DEFAULT_MARKETS[0]

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {t('nav.dashboard')}
            </h1>
            <Badge variant="outline">Live Workspace</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Real-time agricultural market summaries, 14-day price momentum, and multi-factor crop suitability rankings.
          </p>
        </div>

        {/* Mandi Selector */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-border shadow-subtle dark:bg-neutral-900">
          <MapPin className="w-4 h-4 text-neutral-400" />
          <label htmlFor="market-select" className="text-xs font-medium text-muted-foreground">
            Mandi:
          </label>
          <select
            id="market-select"
            value={selectedMarketId}
            onChange={handleMarketChange}
            className="bg-transparent text-xs sm:text-sm font-semibold text-foreground focus:outline-none cursor-pointer"
          >
            {markets.map((m) => (
              <option key={m.id} value={m.id} className="dark:bg-neutral-900">
                {m.name} ({m.state})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Standby/Offline Notice Banner if backend is not running */}
      {error && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/70 text-amber-900 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Backend Standby:</strong> {error}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchDashboard(selectedMarketId)}
            className="h-8 text-xs shrink-0 bg-white dark:bg-neutral-900"
          >
            <RefreshCw className={loading ? 'w-3 h-3 animate-spin mr-1.5' : 'w-3 h-3 mr-1.5'} />
            <span>Retry Connection</span>
          </Button>
        </div>
      )}

      {/* Key Metric Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <span className="text-xs text-muted-foreground font-medium">Crops Monitored</span>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 text-foreground font-mono">
              <AnimatedNumber value={summary.total_crops || 10} />
            </div>
            <span className="text-[11px] text-muted-foreground mt-0.5 block">
              10 Core Commodity Groups
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <span className="text-xs text-muted-foreground font-medium">Tracked Mandis</span>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 text-foreground font-mono">
              <AnimatedNumber value={summary.total_markets || 20} />
            </div>
            <span className="text-[11px] text-muted-foreground mt-0.5 block">
              Across 5 Indian States
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <span className="text-xs text-muted-foreground font-medium">Price Observations</span>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 text-foreground font-mono">
              <AnimatedNumber value={summary.total_observations || 146000} />
            </div>
            <span className="text-[11px] text-muted-foreground mt-0.5 block">
              Daily Relational Records
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <span className="text-xs text-muted-foreground font-medium">Selected Market</span>
            <div className="text-lg sm:text-xl font-bold mt-1 text-foreground truncate">
              {activeMarket.name}
            </div>
            <span className="text-[11px] text-muted-foreground mt-0.5 block">
              {activeMarket.state}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Price Momentum & Top Recommendations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 14-Day Price Momentum List (2 Cols) */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/60">
            <div>
              <CardTitle>14-Day Price Momentum</CardTitle>
              <CardDescription>
                Recent price velocity for staple commodities in {activeMarket.name}.
              </CardDescription>
            </div>
            <Link to="/forecast">
              <Button variant="outline" size="sm">
                <span>Forecast Prices</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/60">
              {trends.map((trend) => {
                const isPositive = trend.change >= 0
                return (
                  <div
                    key={trend.crop_id}
                    className="p-4 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-foreground">
                        {trend.crop_name}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono">
                        Commodity ID: #{trend.crop_id}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-bold text-foreground font-mono">
                        ₹{(trend.latest_price || 0).toLocaleString()}/q
                      </div>
                      <div
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          isPositive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        {isPositive ? (
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5 text-neutral-400" />
                        )}
                        <span className="font-mono">
                          {isPositive ? '+' : ''}₹{trend.change} ({trend.pct_change}%)
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Recommended Crops (1 Col) */}
        <Card>
          <CardHeader className="pb-3 border-b border-border/60">
            <div className="flex items-center justify-between">
              <CardTitle>Top Crop Selections</CardTitle>
              <Sparkles className="w-4 h-4 text-neutral-400" />
            </div>
            <CardDescription>
              Highest multi-factor suitability in {activeMarket.name}.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {topCrops.map((crop, idx) => (
              <div
                key={crop.crop_id}
                className="p-3.5 rounded-lg border border-border bg-neutral-50/60 dark:bg-neutral-900/40 space-y-2 hover:border-neutral-400 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center font-mono dark:bg-white dark:text-black">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-foreground">
                      {crop.crop_name}
                    </span>
                  </div>
                  <Badge variant="positive">Score {crop.score}</Badge>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border/60">
                  <span className="text-muted-foreground">Expected Net Margin:</span>
                  <span className="font-mono font-bold text-foreground">
                    ₹{(crop.expected_net_profit_per_acre || 0).toLocaleString()}/acre
                  </span>
                </div>
              </div>
            ))}

            <div className="pt-2">
              <Link to="/recommendations">
                <Button variant="secondary" size="sm" className="w-full">
                  <span>Complete Suitability Model</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Analytical Tools Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <Link to="/profit" className="group">
          <Card className="p-5 hover:border-neutral-400 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                Profit & Scenarios
              </span>
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Simulate price and yield shocks with cultivation expense models.
            </p>
          </Card>
        </Link>

        <Link to="/markets" className="group">
          <Card className="p-5 hover:border-neutral-400 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                Mandi Matrix
              </span>
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Compare modal prices and demand across 20 APMC markets in 5 states.
            </p>
          </Card>
        </Link>

        <Link to="/risk" className="group">
          <Card className="p-5 hover:border-neutral-400 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                Risk Modeling
              </span>
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Analyze price coefficient of variation ($CV = \sigma / \mu$) and volatility tiers.
            </p>
          </Card>
        </Link>
      </div>
    </div>
  )
}
