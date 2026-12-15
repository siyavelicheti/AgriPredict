import React, { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ArrowUpDown,
  Search,
  AlertCircle
} from 'lucide-react'
import { cropsApi, pricesApi } from '../services/api'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'

const DEFAULT_CROPS = [
  { id: 1, name: 'Rice (Paddy)' },
  { id: 2, name: 'Wheat' },
  { id: 3, name: 'Maize' },
  { id: 4, name: 'Cotton' },
  { id: 5, name: 'Tomato' },
]

const DEFAULT_MARKETS_COMPARISON = [
  { market_id: 1, market_name: 'Ahmedabad APMC', district: 'Ahmedabad', state: 'Gujarat', modal_price: 2420, min_price: 2350, max_price: 2490, demand_level: 'High' },
  { market_id: 2, market_name: 'Surat APMC', district: 'Surat', state: 'Gujarat', modal_price: 2380, min_price: 2310, max_price: 2450, demand_level: 'High' },
  { market_id: 3, market_name: 'Rajkot APMC', district: 'Rajkot', state: 'Gujarat', modal_price: 2350, min_price: 2280, max_price: 2410, demand_level: 'Medium' },
  { market_id: 4, market_name: 'Guntur APMC', district: 'Guntur', state: 'Andhra Pradesh', modal_price: 2310, min_price: 2240, max_price: 2370, demand_level: 'Medium' },
  { market_id: 5, market_name: 'Kurnool APMC', district: 'Kurnool', state: 'Andhra Pradesh', modal_price: 2280, min_price: 2200, max_price: 2340, demand_level: 'Low' },
]

export default function MarketsPage() {
  const { t } = useTranslation()

  const [crops, setCrops] = useState(DEFAULT_CROPS)
  const [selectedCropId, setSelectedCropId] = useState(1)
  const [comparisonData, setComparisonData] = useState(null)
  const [searchState, setSearchState] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [sortAsc, setSortAsc] = useState(false)

  useEffect(() => {
    let mounted = true
    cropsApi
      .list()
      .then((cList) => {
        if (mounted && Array.isArray(cList) && cList.length > 0) {
          setCrops(cList)
          if (!selectedCropId) {
            setSelectedCropId(cList[0].id)
          }
        }
      })
      .catch(() => {
        // Keep default crops
      })
    return () => {
      mounted = false
    }
  }, [selectedCropId])

  const fetchComparison = useCallback(async () => {
    if (!selectedCropId) return
    setLoading(true)
    setError(null)
    try {
      const data = await pricesApi.compare(selectedCropId)
      if (data && typeof data === 'object') {
        setComparisonData(data)
      }
    } catch (err) {
      setError(err.message || 'Backend is in standby. Showing regional baseline price matrix.')
    } finally {
      setLoading(false)
    }
  }, [selectedCropId])

  useEffect(() => {
    fetchComparison()
  }, [fetchComparison])

  const rawMarkets = comparisonData?.markets || DEFAULT_MARKETS_COMPARISON
  const marketsList = Array.isArray(rawMarkets) && rawMarkets.length > 0 ? rawMarkets : DEFAULT_MARKETS_COMPARISON

  let filteredMarkets = searchState
    ? marketsList.filter(
        (m) =>
          m.state.toLowerCase().includes(searchState.toLowerCase()) ||
          m.market_name.toLowerCase().includes(searchState.toLowerCase()) ||
          m.district.toLowerCase().includes(searchState.toLowerCase())
      )
    : [...marketsList]

  filteredMarkets.sort((a, b) =>
    sortAsc ? (a.modal_price || 0) - (b.modal_price || 0) : (b.modal_price || 0) - (a.modal_price || 0)
  )

  const sortedByPrice = [...marketsList].sort((a, b) => (b.modal_price || 0) - (a.modal_price || 0))
  const highestMandi = sortedByPrice[0] || DEFAULT_MARKETS_COMPARISON[0]
  const lowestMandi = sortedByPrice[sortedByPrice.length - 1] || DEFAULT_MARKETS_COMPARISON[DEFAULT_MARKETS_COMPARISON.length - 1]
  const priceSpread = Math.max(0, (highestMandi.modal_price || 0) - (lowestMandi.modal_price || 0))

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {t('nav.markets')} Intelligence
            </h1>
            <Badge variant="outline">Inter-Mandi Matrix</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Compare spot modal prices, arrival volumes, and inter-state price realization across 20 APMC mandis.
          </p>
        </div>

        {/* Commodity Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-muted-foreground">Crop:</label>
          <Select
            value={selectedCropId}
            onChange={(e) => setSelectedCropId(parseInt(e.target.value, 10))}
            className="w-44"
          >
            {(crops || []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Standby/Offline Notice Banner */}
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
            onClick={fetchComparison}
            className="h-8 text-xs shrink-0 bg-white dark:bg-neutral-900"
          >
            <span>Retry Connection</span>
          </Button>
        </div>
      )}

      {/* Top Highlights Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Highest Price Mandi
              </span>
              <div className="text-lg font-bold text-foreground mt-1">
                {highestMandi.market_name}
              </div>
              <span className="text-[11px] text-muted-foreground">
                {highestMandi.district}, {highestMandi.state}
              </span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-foreground font-mono">
                ₹{Number(highestMandi.modal_price || 0).toLocaleString()}
              </div>
              <span className="text-[11px] text-muted-foreground">/ quintal</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Lowest Price Mandi
              </span>
              <div className="text-lg font-bold text-foreground mt-1">
                {lowestMandi.market_name}
              </div>
              <span className="text-[11px] text-muted-foreground">
                {lowestMandi.district}, {lowestMandi.state}
              </span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-foreground font-mono">
                ₹{Number(lowestMandi.modal_price || 0).toLocaleString()}
              </div>
              <span className="text-[11px] text-muted-foreground">/ quintal</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Inter-Mandi Spread
              </span>
              <div className="text-lg font-bold text-foreground mt-1">
                Arbitrage Opportunity
              </div>
              <span className="text-[11px] text-muted-foreground">
                Max regional differential
              </span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-foreground font-mono">
                ₹{Number(priceSpread || 0).toLocaleString()}
              </div>
              <span className="text-[11px] text-muted-foreground">/ quintal gap</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Matrix Table Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
          <div>
            <CardTitle>Mandi Price Matrix</CardTitle>
            <CardDescription>
              Comparing modal prices, price range spread, and current demand sentiment.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Filter by state or mandi..."
                value={searchState}
                onChange={(e) => setSearchState(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-neutral-100 rounded-md border border-input focus:outline-none focus:ring-1 focus:ring-ring dark:bg-neutral-900 w-56"
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortAsc(!sortAsc)}
              className="h-8 text-xs"
            >
              <ArrowUpDown className="w-3 h-3 mr-1" />
              <span>{sortAsc ? 'Price: Low-High' : 'Price: High-Low'}</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 border-b border-border text-muted-foreground font-semibold dark:bg-neutral-900/60 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Mandi / Market</th>
                <th className="py-3 px-4">State & Region</th>
                <th className="py-3 px-4 text-right">Modal Price (₹/q)</th>
                <th className="py-3 px-4 text-right">Min Price</th>
                <th className="py-3 px-4 text-right">Max Price</th>
                <th className="py-3 px-4 text-center">Demand Signal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredMarkets.map((m, idx) => (
                <tr
                  key={m.market_id || idx}
                  className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40 transition-colors"
                >
                  <td className="py-3 px-4 font-mono font-bold text-muted-foreground">
                    #{idx + 1}
                  </td>
                  <td className="py-3 px-4 font-semibold text-foreground">
                    {m.market_name}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">
                    {m.district}, {m.state}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-foreground">
                    ₹{Number(m.modal_price || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-muted-foreground">
                    ₹{Number(m.min_price || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-muted-foreground">
                    ₹{Number(m.max_price || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Badge
                      variant={
                        m.demand_level === 'High'
                          ? 'positive'
                          : m.demand_level === 'Medium'
                          ? 'secondary'
                          : 'neutral'
                      }
                    >
                      {m.demand_level || 'Normal'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
