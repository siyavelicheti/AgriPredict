import React, { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Sparkles, CheckCircle2 } from 'lucide-react'
import { marketsApi, recommendationApi } from '../services/api'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Select } from '../components/ui/Select'
import { Input } from '../components/ui/Input'

const SOIL_TYPES = ['Alluvial', 'Black', 'Red Loam', 'Sandy Loam', 'Clay Loam', 'Red Sandy']

export default function RecommendationsPage() {
  const { t } = useTranslation()

  const [markets, setMarkets] = useState([])
  const [selectedMarketId, setSelectedMarketId] = useState(1)
  const [season, setSeason] = useState('Kharif')
  const [acres, setAcres] = useState(5.0)
  const [soilType, setSoilType] = useState('Alluvial')
  const [soilPh, setSoilPh] = useState(7.2)
  const [horizonDays, setHorizonDays] = useState(60)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [results, setResults] = useState(null)

  useEffect(() => {
    marketsApi
      .list()
      .then((mList) => {
        setMarkets(mList)
        if (mList.length > 0 && !selectedMarketId) {
          setSelectedMarketId(mList[0].id)
        }
      })
      .catch((err) => console.error('Failed to load markets', err))
  }, [selectedMarketId])

  const fetchRecommendations = useCallback(async () => {
    if (!selectedMarketId) return
    setLoading(true)
    setError(null)
    try {
      const data = await recommendationApi.recommend({
        market_id: selectedMarketId,
        season,
        acres: parseFloat(acres) || 5.0,
        soil_type: soilType,
        soil_ph: parseFloat(soilPh),
        horizon_days: horizonDays,
      })
      setResults(data)
    } catch (err) {
      setError(err.message || 'Failed to compute crop recommendations.')
    } finally {
      setLoading(false)
    }
  }, [selectedMarketId, season, acres, soilType, soilPh, horizonDays])

  useEffect(() => {
    fetchRecommendations()
  }, [fetchRecommendations])

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {t('nav.recommendations')}
            </h1>
            <Badge variant="outline">Multi-Factor Engine</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Algorithmic crop ranking combining projected net margin (35%), market demand (20%), weather suitability (15%), soil pH (15%), and historical price stability (15%).
          </p>
        </div>
      </div>

      {/* Input Parameters Card */}
      <Card>
        <CardContent className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          {/* Market */}
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-foreground">Target Mandi / Region</label>
            <Select
              value={selectedMarketId}
              onChange={(e) => setSelectedMarketId(parseInt(e.target.value, 10))}
            >
              {markets.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.state})
                </option>
              ))}
            </Select>
          </div>

          {/* Season */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Season</label>
            <Select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
            >
              <option value="Kharif">Kharif (Monsoon)</option>
              <option value="Rabi">Rabi (Winter)</option>
              <option value="Zaid">Zaid (Summer)</option>
            </Select>
          </div>

          {/* Acreage */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Land Acreage</label>
            <Input
              type="number"
              min="0.5"
              step="0.5"
              value={acres}
              onChange={(e) => setAcres(e.target.value)}
            />
          </div>

          {/* Soil Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Soil Classification</label>
            <Select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
            >
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>

          {/* Soil pH */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Soil pH</label>
            <Input
              type="number"
              min="4.0"
              max="9.5"
              step="0.1"
              value={soilPh}
              onChange={(e) => setSoilPh(parseFloat(e.target.value) || 7.0)}
            />
          </div>

          {/* Horizon */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Forecast Horizon</label>
            <Select
              value={horizonDays}
              onChange={(e) => setHorizonDays(parseInt(e.target.value, 10))}
            >
              <option value={30}>30 Days</option>
              <option value={60}>60 Days</option>
              <option value={90}>90 Days</option>
            </Select>
          </div>

          {/* Run Recommendation Button */}
          <div className="sm:col-span-2 lg:col-span-6 flex justify-end pt-2">
            <Button
              onClick={fetchRecommendations}
              loading={loading}
              variant="primary"
              size="md"
            >
              <span>Rank Suitable Crops</span>
              <Sparkles className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/5 text-destructive text-sm flex items-center justify-between">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={fetchRecommendations}>
            Retry
          </Button>
        </div>
      )}

      {/* Results Section */}
      {results && results.recommendations && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Evaluated <strong className="text-foreground">{results.total_evaluated} crops</strong> for{' '}
              <strong className="text-foreground">{results.market.name}</strong> ({results.query.season} Season, {results.query.acres} Acres).
            </div>
            <Badge variant="neutral">Sorted by Suitability Score</Badge>
          </div>

          {/* Candidate Crop Cards List */}
          <div className="space-y-4">
            {results.recommendations.map((rec) => (
              <Card
                key={rec.crop_id}
                className="overflow-hidden hover:border-neutral-400 transition-colors"
              >
                <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                  {/* Col 1: Crop Identity & Score */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center font-mono dark:bg-white dark:text-black">
                        #{rec.rank}
                      </span>
                      <div>
                        <h3 className="text-lg font-bold text-foreground">{rec.crop_name}</h3>
                        <span className="text-xs text-muted-foreground font-mono">
                          Duration: {rec.duration_days} days
                        </span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-extrabold text-foreground font-mono">
                          {rec.score}
                        </span>
                        <span className="text-xs text-muted-foreground font-medium">/ 100 Score</span>
                      </div>
                      <Badge variant="positive" className="mt-1">
                        {rec.risk.category} Risk Volatility
                      </Badge>
                    </div>
                  </div>

                  {/* Col 2: 5-Factor Score Bars */}
                  <div className="space-y-2 lg:col-span-1 border-t lg:border-t-0 lg:border-l border-border/60 pt-4 lg:pt-0 lg:pl-6">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                      Factor Evaluation
                    </span>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Profitability (35%):</span>
                        <span className="font-mono font-medium">{rec.factor_scores.profitability}%</span>
                      </div>
                      <div className="w-full bg-neutral-100 rounded-full h-1.5 dark:bg-neutral-800">
                        <div
                          className="bg-black h-1.5 rounded-full dark:bg-white"
                          style={{ width: `${rec.factor_scores.profitability}%` }}
                        />
                      </div>

                      <div className="flex justify-between pt-1">
                        <span className="text-muted-foreground">Demand (20%):</span>
                        <span className="font-mono font-medium">{rec.factor_scores.demand}%</span>
                      </div>
                      <div className="w-full bg-neutral-100 rounded-full h-1.5 dark:bg-neutral-800">
                        <div
                          className="bg-black h-1.5 rounded-full dark:bg-white"
                          style={{ width: `${rec.factor_scores.demand}%` }}
                        />
                      </div>

                      <div className="flex justify-between pt-1">
                        <span className="text-muted-foreground">Weather (15%):</span>
                        <span className="font-mono font-medium">{rec.factor_scores.weather_suitability}%</span>
                      </div>
                      <div className="w-full bg-neutral-100 rounded-full h-1.5 dark:bg-neutral-800">
                        <div
                          className="bg-black h-1.5 rounded-full dark:bg-white"
                          style={{ width: `${rec.factor_scores.weather_suitability}%` }}
                        />
                      </div>

                      <div className="flex justify-between pt-1">
                        <span className="text-muted-foreground">Soil Suitability (15%):</span>
                        <span className="font-mono font-medium">{rec.factor_scores.soil_suitability}%</span>
                      </div>
                      <div className="w-full bg-neutral-100 rounded-full h-1.5 dark:bg-neutral-800">
                        <div
                          className="bg-black h-1.5 rounded-full dark:bg-white"
                          style={{ width: `${rec.factor_scores.soil_suitability}%` }}
                        />
                      </div>

                      <div className="flex justify-between pt-1">
                        <span className="text-muted-foreground">Price Stability (15%):</span>
                        <span className="font-mono font-medium">{rec.factor_scores.price_stability}%</span>
                      </div>
                      <div className="w-full bg-neutral-100 rounded-full h-1.5 dark:bg-neutral-800">
                        <div
                          className="bg-black h-1.5 rounded-full dark:bg-white"
                          style={{ width: `${rec.factor_scores.price_stability}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Col 3: Economics Breakdown */}
                  <div className="space-y-2 border-t lg:border-t-0 lg:border-l border-border/60 pt-4 lg:pt-0 lg:pl-6 text-xs font-mono">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2 font-sans">
                      Production Economics
                    </span>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Yield:</span>
                      <span className="font-bold">{rec.economics.yield_per_acre} q/acre</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expected Price:</span>
                      <span className="font-bold">₹{Number(rec.expected_price || 0).toLocaleString()}/q</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Cultivation Cost:</span>
                      <span>₹{Number(rec.economics?.cost_per_acre || 0).toLocaleString()}/acre</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-border/60 font-bold text-foreground">
                      <span>Net Profit / Acre:</span>
                      <span className="text-emerald-700 dark:text-emerald-400">
                        ₹{Number(rec.economics?.net_profit_per_acre || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Net Margin ({results.query?.acres || 5}ac):</span>
                      <span className="font-bold">₹{Number(rec.economics?.net_profit || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Break-Even Price:</span>
                      <span>₹{rec.economics.break_even_price}/q</span>
                    </div>
                  </div>

                  {/* Col 4: Plain-Language Reasons */}
                  <div className="space-y-2 border-t lg:border-t-0 lg:border-l border-border/60 pt-4 lg:pt-0 lg:pl-6">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                      Rationale & Insights
                    </span>
                    <ul className="space-y-2 text-xs text-muted-foreground">
                      {rec.reasons.map((r, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-neutral-500 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
