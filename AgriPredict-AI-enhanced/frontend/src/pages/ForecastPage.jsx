import React, { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, TrendingUp, ShieldCheck, Layers } from 'lucide-react'
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts'
import { cropsApi, marketsApi, pricesApi, forecastApi } from '../services/api'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Select } from '../components/ui/Select'

const ForecastCustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const hist = payload.find((p) => p.dataKey === 'historical_price')?.value
    const fore = payload.find((p) => p.dataKey === 'forecast_price')?.value
    const range = payload.find((p) => p.dataKey === 'confidence_band')?.value
    return (
      <div className="bg-white p-3 rounded-lg border border-border shadow-modal text-xs space-y-1 font-mono dark:bg-neutral-950">
        <div className="text-muted-foreground">{label}</div>
        {hist != null && (
          <div className="text-black dark:text-white font-bold">
            Observed Price: ₹{Number(hist || 0).toLocaleString()}/q
          </div>
        )}
        {fore != null && (
          <div className="text-emerald-700 dark:text-emerald-400 font-bold">
            Forecast Price: ₹{Number(fore || 0).toLocaleString()}/q
          </div>
        )}
        {Array.isArray(range) && range.length === 2 && range[0] != null && (
          <div className="text-neutral-500 dark:text-neutral-400">
            80% Band: ₹{Number(range[0]).toLocaleString()} – ₹{Number(range[1]).toLocaleString()}/q
          </div>
        )}
      </div>
    )
  }
  return null
}

export default function ForecastPage() {
  const { t } = useTranslation()

  const [crops, setCrops] = useState([])
  const [markets, setMarkets] = useState([])
  const [selectedCropId, setSelectedCropId] = useState(1)
  const [selectedMarketId, setSelectedMarketId] = useState(1)
  const [horizonDays, setHorizonDays] = useState(30)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [chartData, setChartData] = useState([])

  useEffect(() => {
    Promise.all([cropsApi.list(), marketsApi.list()])
      .then(([cropsList, marketsList]) => {
        setCrops(cropsList)
        setMarkets(marketsList)
        if (cropsList.length > 0) setSelectedCropId(cropsList[0].id)
        if (marketsList.length > 0) setSelectedMarketId(marketsList[0].id)
      })
      .catch((err) => console.error('Failed to load filters', err))
  }, [])

  const runForecast = useCallback(async () => {
    if (!selectedCropId || !selectedMarketId) return
    setLoading(true)
    setError(null)
    try {
      const [predRes, trajRes, histRes] = await Promise.all([
        forecastApi.predict({
          crop_id: selectedCropId,
          market_id: selectedMarketId,
          horizon_days: horizonDays,
        }),
        forecastApi.getTrajectory({
          crop_id: selectedCropId,
          market_id: selectedMarketId,
          horizon_days: horizonDays,
        }).catch(() => null),
        pricesApi.getHistory(selectedCropId, selectedMarketId, 1, 60),
      ])

      const pred = predRes.data
      setPrediction(pred)

      const historicalPoints = (histRes.records || []).map((r) => ({
        date: r.price_date,
        historical_price: r.modal_price,
        forecast_price: null,
        confidence_band: null,
      }))

      if (historicalPoints.length > 0) {
        const lastHist = historicalPoints[historicalPoints.length - 1]
        historicalPoints.push({
          date: lastHist.date,
          historical_price: lastHist.historical_price,
          forecast_price: lastHist.historical_price,
          confidence_band: [lastHist.historical_price, lastHist.historical_price],
        })

        const trajectoryPoints = trajRes?.trajectory?.length
          ? trajRes.trajectory
          : [
              {
                horizon_days: pred.horizon_days,
                target_date: pred.target_date,
                predicted_price: pred.predicted_price,
                lower_price: pred.lower_price,
                upper_price: pred.upper_price,
              },
            ]

        trajectoryPoints.forEach((pt) => {
          historicalPoints.push({
            date: pt.target_date,
            historical_price: null,
            forecast_price: pt.predicted_price,
            confidence_band: [pt.lower_price, pt.upper_price],
          })
        })
      }

      setChartData(historicalPoints)
    } catch (err) {
      setError(err.message || 'Forecast generation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [selectedCropId, selectedMarketId, horizonDays])

  useEffect(() => {
    runForecast()
  }, [runForecast])

  const handleDownloadCsv = async () => {
    if (!prediction || !prediction.prediction_id) return
    try {
      const response = await forecastApi.getReport(prediction.prediction_id, 'csv')
      const url = window.URL.createObjectURL(new Blob([response]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `forecast_crop_${prediction.crop_id}_mandi_${prediction.market_id}.csv`)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
    } catch (err) {
      alert('Failed to download report: ' + err.message)
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {t('nav.forecast')}
            </h1>
            <Badge variant="outline">Multi-Horizon Trajectory Engine</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Machine learning regression models predicting 30/60/90-day harvest price trajectories with shaded 80% empirical uncertainty bands.
          </p>
        </div>

        {prediction && (
          <Button onClick={handleDownloadCsv} variant="secondary" size="sm">
            <Download className="w-3.5 h-3.5 mr-1.5" />
            <span>Download Audit CSV</span>
          </Button>
        )}
      </div>

      {/* Control Bar Card */}
      <Card>
        <CardContent className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Commodity</label>
            <Select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(parseInt(e.target.value, 10))}
            >
              {crops.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Target Mandi</label>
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

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Primary Horizon</label>
            <div className="flex rounded-md border border-input p-0.5 bg-neutral-100 dark:bg-neutral-900">
              {[30, 60, 90].map((h) => (
                <button
                  key={h}
                  onClick={() => setHorizonDays(h)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded transition-all ${
                    horizonDays === h
                      ? 'bg-white text-black shadow-2xs font-bold dark:bg-neutral-950 dark:text-white'
                      : 'text-neutral-500 hover:text-foreground'
                  }`}
                >
                  {h} Days
                </button>
              ))}
            </div>
          </div>

          <div>
            <Button onClick={runForecast} loading={loading} variant="primary" className="w-full">
              <span>Generate Forecast</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/5 text-destructive text-sm flex items-center justify-between">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={runForecast}>
            Retry
          </Button>
        </div>
      )}

      {prediction && (
        <div className="space-y-6">
          {/* KPI Output Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Expected Harvest Price ({prediction.horizon_days}d)
                  </span>
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-3xl font-extrabold text-foreground font-mono mt-1">
                  ₹{Number(prediction.predicted_price || 0).toLocaleString()}
                  <span className="text-xs font-normal text-muted-foreground ml-1">/ quintal</span>
                </div>
                <div className="text-xs text-muted-foreground font-mono mt-1">
                  Target Date: <strong className="text-foreground">{prediction.target_date}</strong>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    80% Empirical Uncertainty Bounds
                  </span>
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-xl font-bold text-foreground font-mono mt-1">
                  ₹{Number(prediction.lower_price || 0).toLocaleString()} &mdash; ₹{Number(prediction.upper_price || 0).toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Validation Residual Quantiles (q10 to q90)
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Model Provenance
                  </span>
                  <Layers className="w-4 h-4 text-neutral-500" />
                </div>
                <div className="text-sm font-bold text-foreground mt-1 capitalize">
                  {(prediction.selected_model || 'random_forest').replace(/_/g, ' ')} ({prediction.model_version})
                </div>
                <div className="text-xs text-muted-foreground font-mono mt-1">
                  Holdout Coverage: {prediction.uncertainty_coverage_pct}%
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Market Feature Drivers */}
          {Array.isArray(prediction.feature_drivers) && prediction.feature_drivers.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Key Market & Weather Drivers</CardTitle>
                <CardDescription>Real-time signals influencing this mandi price projection</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                {prediction.feature_drivers.map((drv, idx) => (
                  <div key={idx} className="p-3 rounded-lg border border-border bg-neutral-50/60 dark:bg-neutral-900/60 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">{drv.factor}</span>
                      <Badge variant="outline">{drv.impact}</Badge>
                    </div>
                    <div className="text-xs font-mono text-muted-foreground">{drv.value}</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Recharts Composed Price Curve + Confidence Band Chart */}
          <Card>
            <CardHeader className="pb-2 border-b border-border/60">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle>Historical Price Series & 30/60/90-Day Forecast Trajectory</CardTitle>
                  <CardDescription>
                    Solid line shows observed mandi prices; dashed line and shaded band show projected trajectory with 80% uncertainty range.
                  </CardDescription>
                </div>
                <Badge variant="neutral">As of {prediction.as_of_date}</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 20, right: 20, left: 10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: '#737373' }}
                      tickLine={false}
                      axisLine={{ stroke: '#E5E5E5' }}
                    />
                    <YAxis
                      domain={['auto', 'auto']}
                      tick={{ fontSize: 11, fill: '#737373' }}
                      tickLine={false}
                      axisLine={{ stroke: '#E5E5E5' }}
                      tickFormatter={(v) => `₹${v}`}
                    />
                    <Tooltip content={<ForecastCustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                    <Area
                      type="monotone"
                      dataKey="confidence_band"
                      name="80% Uncertainty Band"
                      stroke="none"
                      fill="#10b981"
                      fillOpacity={0.16}
                    />
                    <Line
                      type="monotone"
                      dataKey="historical_price"
                      name="Observed Modal Price"
                      stroke="#000000"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="forecast_price"
                      name="Forecast Trajectory (30/60/90d)"
                      stroke="#059669"
                      strokeWidth={2.5}
                      strokeDasharray="5 5"
                      dot={{ r: 5, fill: '#059669' }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
