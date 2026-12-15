import React, { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import {
  CloudSun,
  Droplets,
  Thermometer,
  Layers,
  RefreshCw,
  AlertCircle
} from 'lucide-react'
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts'
import { marketsApi, analyticsApi } from '../services/api'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'

const DEFAULT_MARKETS = [
  { id: 1, name: 'Ahmedabad APMC', state: 'Gujarat' },
  { id: 2, name: 'Surat APMC', state: 'Gujarat' },
  { id: 3, name: 'Rajkot APMC', state: 'Gujarat' },
  { id: 4, name: 'Guntur APMC', state: 'Andhra Pradesh' },
]

const DEFAULT_WEATHER_OBSERVATIONS = [
  { observation_date: '2026-10-01', temperature_c: 28.5, rainfall_mm: 12.0, humidity_pct: 68 },
  { observation_date: '2026-10-10', temperature_c: 29.2, rainfall_mm: 5.5, humidity_pct: 62 },
  { observation_date: '2026-10-20', temperature_c: 27.8, rainfall_mm: 0.0, humidity_pct: 55 },
  { observation_date: '2026-11-01', temperature_c: 26.4, rainfall_mm: 0.0, humidity_pct: 50 },
  { observation_date: '2026-11-10', temperature_c: 25.1, rainfall_mm: 0.0, humidity_pct: 48 },
  { observation_date: '2026-11-20', temperature_c: 24.3, rainfall_mm: 0.0, humidity_pct: 46 },
]

const DEFAULT_SOIL = {
  soil_type: 'Alluvial Loam',
  ph: 7.2,
  suitability: 'High retention capacity, optimal for cereals and pulses.',
}

// Custom Chart Tooltip
const WeatherCustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const temp = payload.find((p) => p.dataKey === 'temperature_c')?.value
    const rain = payload.find((p) => p.dataKey === 'rainfall_mm')?.value
    const hum = payload.find((p) => p.dataKey === 'humidity_pct')?.value
    return (
      <div className="bg-white p-3 rounded-lg border border-border shadow-modal text-xs space-y-1 font-mono dark:bg-neutral-950">
        <div className="text-muted-foreground">{label}</div>
        <div className="text-foreground font-bold">Temperature: {temp}°C</div>
        <div className="text-neutral-500 font-bold">Rainfall: {rain} mm</div>
        <div className="text-neutral-500 font-bold">Humidity: {hum}%</div>
      </div>
    )
  }
  return null
}

export default function WeatherPage() {
  const { t } = useTranslation()

  const [markets, setMarkets] = useState(DEFAULT_MARKETS)
  const [selectedMarketId, setSelectedMarketId] = useState(1)
  const [weatherData, setWeatherData] = useState(null)
  const [soilData, setSoilData] = useState([DEFAULT_SOIL])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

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
    return () => {
      mounted = false
    }
  }, [selectedMarketId])

  const fetchWeather = useCallback(() => {
    if (!selectedMarketId) return
    setLoading(true)
    setError(null)
    const weatherReq = (analyticsApi.getWeather || analyticsApi.getWeatherHistory)
      ? (analyticsApi.getWeather || analyticsApi.getWeatherHistory)(selectedMarketId, 90)
      : Promise.resolve(null)
    const soilReq = (marketsApi.getSoil || analyticsApi.getSoilData)
      ? (marketsApi.getSoil || analyticsApi.getSoilData)(selectedMarketId)
      : Promise.resolve([DEFAULT_SOIL])

    Promise.all([weatherReq, soilReq])
      .then(([wRes, sRes]) => {
        const wData = wRes?.data || wRes
        const sData = sRes?.data || sRes
        if (wData) setWeatherData(wData)
        if (Array.isArray(sData) && sData.length > 0) setSoilData(sData)
      })
      .catch((err) => {
        setError(err.message || 'Backend is in standby. Showing regional agro-climatic baseline.')
      })
      .finally(() => setLoading(false))
  }, [selectedMarketId])

  useEffect(() => {
    fetchWeather()
  }, [fetchWeather])

  const observations = weatherData?.observations && weatherData.observations.length > 0
    ? weatherData.observations
    : DEFAULT_WEATHER_OBSERVATIONS
  const latestObs = observations[observations.length - 1]
  const currentSoil = (Array.isArray(soilData) && soilData.length > 0) ? soilData[0] : DEFAULT_SOIL

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {t('nav.weather')} & Regional Soil Analysis
            </h1>
            <Badge variant="outline">Agro-Meteorology</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Simulated daily temperature, precipitation, and relative humidity correlated with local soil classifications.
          </p>
        </div>

        {/* Mandi Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-muted-foreground">Mandi:</label>
          <Select
            value={selectedMarketId}
            onChange={(e) => setSelectedMarketId(parseInt(e.target.value, 10))}
            className="w-52"
          >
            {(markets || []).map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.state})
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
            onClick={fetchWeather}
            className="h-8 text-xs shrink-0 bg-white dark:bg-neutral-900"
          >
            <RefreshCw className={loading ? 'w-3 h-3 animate-spin mr-1.5' : 'w-3 h-3 mr-1.5'} />
            <span>Retry Connection</span>
          </Button>
        </div>
      )}

      {/* Key Observations Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-neutral-400" />
              Temperature
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono mt-1">
              {latestObs?.temperature_c}°C
            </div>
            <span className="text-[11px] text-muted-foreground">Daily Mean</span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-neutral-400" />
              Precipitation
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono mt-1">
              {latestObs?.rainfall_mm} mm
            </div>
            <span className="text-[11px] text-muted-foreground">Daily Rainfall</span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <CloudSun className="w-3.5 h-3.5 text-neutral-400" />
              Relative Humidity
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono mt-1">
              {latestObs?.humidity_pct}%
            </div>
            <span className="text-[11px] text-muted-foreground">Moisture Content</span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-neutral-400" />
              Soil pH Profile
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-foreground font-mono mt-1">
              {currentSoil?.ph ?? 7.2}
            </div>
            <span className="text-[11px] text-muted-foreground truncate block">
              {currentSoil?.soil_type ?? 'Alluvial'}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Dual Axis Weather Chart */}
      <Card>
        <CardHeader className="pb-2 border-b border-border/60">
          <div className="flex items-center justify-between">
            <CardTitle>90-Day Agro-Meteorological History</CardTitle>
            <Badge variant="outline">90-Day Window</Badge>
          </div>
          <CardDescription>
            Daily observed temperature (°C) and precipitation bars (mm) for the selected regional cluster.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={observations} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                <XAxis
                  dataKey="observation_date"
                  tick={{ fontSize: 10, fill: '#737373' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E5E5E5' }}
                />
                <YAxis
                  yAxisId="temp"
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 11, fill: '#737373' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E5E5E5' }}
                  unit="°C"
                />
                <YAxis
                  yAxisId="rain"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#737373' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E5E5E5' }}
                  unit="mm"
                />
                <Tooltip content={<WeatherCustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar
                  yAxisId="rain"
                  dataKey="rainfall_mm"
                  name="Rainfall (mm)"
                  fill="#D4D4D4"
                  radius={[2, 2, 0, 0]}
                />
                <Line
                  yAxisId="temp"
                  type="monotone"
                  dataKey="temperature_c"
                  name="Temperature (°C)"
                  stroke="#000000"
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
