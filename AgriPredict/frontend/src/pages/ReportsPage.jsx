import React, { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, RefreshCw, FileText, Search } from 'lucide-react'
import { forecastApi } from '../services/api'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'

export default function ReportsPage() {
  const { t } = useTranslation()

  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await forecastApi.getHistory({ page: 1, limit: 50 })
      setPredictions(data.predictions || [])
    } catch (err) {
      setError(err.message || 'Failed to load report history.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  const handleDownloadCsv = async (predictionId) => {
    try {
      const response = await forecastApi.getReport(predictionId, 'csv')
      const url = window.URL.createObjectURL(new Blob([response]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `agripredict_audit_report_${predictionId}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      alert('Failed to download report: ' + err.message)
    }
  }

  const filteredPredictions = searchQuery
    ? predictions.filter(
        (p) =>
          p.crop_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.market_name?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : predictions

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {t('nav.reports')} & Audit History
            </h1>
            <Badge variant="outline">Export Center</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Historical log of all generated machine learning predictions with formula-sanitized CSV export for auditing.
          </p>
        </div>

        <Button
          onClick={fetchHistory}
          loading={loading}
          variant="secondary"
          size="sm"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          <span>Refresh History</span>
        </Button>
      </div>

      {/* Reports Table Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
          <div>
            <CardTitle>Stored Forecast Predictions</CardTitle>
            <CardDescription>
              Relational audit records persisted to PostgreSQL with model version and input snapshots.
            </CardDescription>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by crop or mandi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-8"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="p-16 text-center text-xs text-muted-foreground">
              Loading prediction audit history...
            </div>
          ) : error ? (
            <div className="p-6 text-destructive text-sm text-center">{error}</div>
          ) : filteredPredictions.length === 0 ? (
            <div className="p-16 text-center space-y-2">
              <FileText className="w-8 h-8 mx-auto text-neutral-300 dark:text-neutral-700" />
              <div className="text-sm font-semibold text-foreground">No reports generated yet</div>
              <p className="text-xs text-muted-foreground">
                Run a price forecast to save permanent audit records.
              </p>
            </div>
          ) : (
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-50 border-b border-border text-muted-foreground font-semibold dark:bg-neutral-900/60 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Audit ID</th>
                  <th className="py-3 px-4">Commodity</th>
                  <th className="py-3 px-4">Mandi Market</th>
                  <th className="py-3 px-4">Horizon</th>
                  <th className="py-3 px-4">Target Date</th>
                  <th className="py-3 px-4 text-right">Forecast Price</th>
                  <th className="py-3 px-4 text-right">80% Uncertainty Range</th>
                  <th className="py-3 px-4 text-center">Export</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-mono">
                {filteredPredictions.map((p) => (
                  <tr
                    key={p.prediction_id}
                    className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-foreground">
                      #{p.prediction_id}
                    </td>
                    <td className="py-3 px-4 font-sans font-semibold text-foreground">
                      {p.crop_name}
                    </td>
                    <td className="py-3 px-4 font-sans text-muted-foreground">
                      {p.market_name}
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <Badge variant="outline">{p.horizon_days} Days</Badge>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {p.target_date}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-foreground">
                      ₹{Number(p.predicted_price || 0).toLocaleString()}/q
                    </td>
                    <td className="py-3 px-4 text-right text-muted-foreground">
                      ₹{Number(p.lower_price || 0).toLocaleString()} &mdash; ₹{Number(p.upper_price || 0).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Button
                        onClick={() => handleDownloadCsv(p.prediction_id)}
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                      >
                        <Download className="w-3.5 h-3.5 mr-1 text-neutral-500" />
                        <span>CSV</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
