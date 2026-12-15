import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp,
  Sparkles,
  Calculator,
  Store,
  ShieldAlert,
  ArrowRight,
  ChevronRight
} from 'lucide-react'
import AgriLogo from '../assets/branding/AgriLogo'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import AnimatedNumber from '../components/shared/AnimatedNumber'
import CommandPalette from '../components/layout/CommandPalette'

export default function LandingPage() {
  const [commandOpen, setCommandOpen] = useState(false)
  const [activeCropPreview, setActiveCropPreview] = useState('rice')

  const cropPreviews = {
    rice: {
      name: 'Rice (Paddy)',
      currentPrice: 2128,
      forecastPrice: 2099,
      horizon: '30 Days',
      trend: '-1.3%',
      roi: '103%',
      risk: 'Low Risk',
      soil: 'Alluvial (pH 7.2)',
      points: [2150, 2180, 2160, 2190, 2210, 2170, 2128, 2110, 2099],
    },
    wheat: {
      name: 'Wheat',
      currentPrice: 2540,
      forecastPrice: 2680,
      horizon: '60 Days',
      trend: '+5.5%',
      roi: '142%',
      risk: 'Low Risk',
      soil: 'Alluvial / Loam',
      points: [2420, 2450, 2480, 2510, 2500, 2540, 2590, 2640, 2680],
    },
    tomato: {
      name: 'Tomato',
      currentPrice: 2850,
      forecastPrice: 3240,
      horizon: '30 Days',
      trend: '+13.6%',
      roi: '264%',
      risk: 'Medium Risk',
      soil: 'Red Sandy / Loam',
      points: [2400, 2600, 2500, 2750, 2850, 2980, 3120, 3240],
    },
    cotton: {
      name: 'Cotton',
      currentPrice: 6890,
      forecastPrice: 7150,
      horizon: '90 Days',
      trend: '+3.7%',
      roi: '118%',
      risk: 'Low Risk',
      soil: 'Black Soil',
      points: [6700, 6750, 6800, 6820, 6890, 6950, 7050, 7150],
    },
  }

  const activeData = cropPreviews[activeCropPreview]

  return (
    <div className="min-h-screen bg-white text-foreground selection:bg-neutral-900 selection:text-white dark:bg-neutral-950 dark:selection:bg-neutral-100 dark:selection:text-black">
      {/* Global Command Palette */}
      <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />

      {/* 1. Header Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-white/90 backdrop-blur-md dark:bg-neutral-950/90 transition-colors">
        <div className="container mx-auto px-4 sm:px-6 h-16 max-w-7xl flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <AgriLogo />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="flex items-center gap-7 text-xs font-medium text-neutral-600 dark:text-neutral-300">
            <a href="#features" className="hover:text-foreground transition-colors">
              Platform Features
            </a>
            <a href="#preview" className="hover:text-foreground transition-colors">
              Interactive Preview
            </a>
            <a href="#workflow" className="hover:text-foreground transition-colors">
              How It Works
            </a>
            <Link to="/model-performance" className="hover:text-foreground transition-colors">
              Model Performance
            </Link>
          </nav>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative pt-16 sm:pt-24 pb-20 sm:pb-28 overflow-hidden">
        {/* Subtle technical background grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.35] dark:opacity-[0.1]"
          style={{
            backgroundImage:
              'radial-gradient(circle, #d4d4d4 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="container relative mx-auto px-4 sm:px-6 max-w-5xl text-center space-y-7">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase bg-neutral-100 text-neutral-800 border border-neutral-200/80 dark:bg-neutral-900 dark:text-neutral-200 dark:border-neutral-800">
            <span className="w-2 h-2 rounded-full bg-black dark:bg-white" />
            <span>Agricultural Intelligence Platform</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tighter text-foreground leading-[1.05]">
            Predict prices. <br />
            <span className="text-neutral-400 dark:text-neutral-500">Plant smarter.</span>
          </h1>

          {/* Subheading */}
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-neutral-600 dark:text-neutral-400 font-normal leading-relaxed">
            Intelligent crop harvest price forecasting, 5-factor agro-climatic suitability ranking, and transparent cultivation economics — designed for Indian agricultural decision-makers.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to="/dashboard" className="w-full sm:w-auto">
              <Button size="lg" variant="primary" className="w-full sm:w-auto">
                <span>Explore Dashboard</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
            <Link to="/forecast" className="w-full sm:w-auto">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                <span>View Price Forecasts</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Interactive Product Terminal Showcase */}
      <section id="preview" className="py-12 border-y border-border/80 bg-neutral-50/60 dark:bg-neutral-900/30">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="text-center space-y-2 mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Real-Time Model Workspace
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Intelligent Forecasting Terminal
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto">
              Inspect historical momentum, evaluate machine learning horizon predictions, and compare projected net margins across commodities.
            </p>
          </div>

          {/* Terminal Card */}
          <div className="rounded-2xl border border-border bg-white shadow-elevated overflow-hidden dark:bg-neutral-950">
            {/* Terminal Window Header */}
            <div className="px-5 py-3.5 border-b border-border bg-neutral-50 flex flex-wrap items-center justify-between gap-4 dark:bg-neutral-900/60">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                <div className="w-3 h-3 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                <div className="w-3 h-3 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                <span className="ml-2 font-mono text-xs text-neutral-500 font-medium">
                  agripredict-ml://inference-engine/h30-h60-h90
                </span>
              </div>

              {/* Crop Selector Tabs inside Terminal */}
              <div className="flex items-center gap-1 bg-neutral-200/60 p-1 rounded-lg dark:bg-neutral-800">
                {Object.keys(cropPreviews).map((key) => (
                  <button
                    key={key}
                    onClick={() => setActiveCropPreview(key)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${activeCropPreview === key
                        ? 'bg-white text-foreground shadow-2xs dark:bg-neutral-950'
                        : 'text-neutral-500 hover:text-foreground'
                      }`}
                  >
                    {cropPreviews[key].name}
                  </button>
                ))}
              </div>
            </div>

            {/* Terminal Content Body */}
            <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left 2 Cols: Trend Line Visualization */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-border/60">
                  <div>
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Target Mandi & Horizon
                    </span>
                    <h3 className="text-xl font-bold text-foreground mt-0.5">
                      {activeData.name} &bull; Ahmedabad APMC
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{activeData.horizon} Horizon</Badge>
                    <Badge variant="positive">{activeData.risk}</Badge>
                  </div>
                </div>

                {/* Simulated SVG Waveform Chart */}
                <div className="h-48 w-full flex items-end gap-3 pt-6 pb-2 px-2 border-b border-border/60 relative">
                  {/* Subtle Grid Lines */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
                    <div className="border-b border-dashed border-neutral-300 dark:border-neutral-800 w-full" />
                    <div className="border-b border-dashed border-neutral-300 dark:border-neutral-800 w-full" />
                    <div className="border-b border-dashed border-neutral-300 dark:border-neutral-800 w-full" />
                  </div>

                  {/* SVG Line representation */}
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120" preserveAspectRatio="none">
                    {/* Shaded Uncertainty Cone */}
                    <polygon
                      points="370,50 500,20 500,80 370,50"
                      className="fill-neutral-200/50 dark:fill-neutral-800/50"
                    />
                    {/* Historical Solid Line */}
                    <path
                      d="M 10 90 Q 70 70, 130 80 T 250 60 T 370 50"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="text-black dark:text-white"
                    />
                    {/* Forecast Dotted Line */}
                    <path
                      d="M 370 50 L 500 40"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeDasharray="4 4"
                      className="text-neutral-500 dark:text-neutral-400"
                    />
                    {/* Target Prediction Node */}
                    <circle cx="500" cy="40" r="4.5" className="fill-black dark:fill-white" />
                  </svg>
                </div>

                {/* Chart Meta Footnote */}
                <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-black dark:bg-white" />
                    Observed Historical Modal Price
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-t-2 border-dashed border-neutral-500" />
                    Random Forest Forecast (±80% Residual Interval)
                  </span>
                </div>
              </div>

              {/* Right 1 Col: Key Model Metrics */}
              <div className="flex flex-col justify-between space-y-4 bg-neutral-50/70 p-5 rounded-xl border border-border/80 dark:bg-neutral-900/50">
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-semibold text-muted-foreground">Expected Harvest Price</span>
                    <div className="text-3xl font-extrabold text-foreground mt-0.5 font-mono">
                      ₹{Number(activeData.forecastPrice || 0).toLocaleString()}
                      <span className="text-xs text-muted-foreground font-normal ml-1">/ quintal</span>
                    </div>
                    <div className="inline-flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                      Expected Momentum: {activeData.trend}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border/60 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Current Spot Price:</span>
                      <span className="font-mono font-semibold">₹{Number(activeData.currentPrice || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Projected ROI:</span>
                      <span className="font-mono font-semibold text-emerald-600">{activeData.roi}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Optimal Soil:</span>
                      <span className="font-medium text-foreground">{activeData.soil}</span>
                    </div>
                  </div>
                </div>

                <Link to="/forecast">
                  <Button variant="primary" size="md" className="w-full">
                    <span>Full Forecast Analysis</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Bento Grid Features */}
      <section id="features" className="py-20 sm:py-28">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-12">
          {/* Section Header */}
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              System Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Everything required to plan planting with confidence.
            </h2>
            <p className="text-sm text-muted-foreground">
              Integrated agricultural analytics eliminating guesswork across prices, soil parameters, cultivation expenses, and market demand.
            </p>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Price Forecasting (Large Col Span 2) */}
            <div className="md:col-span-2 rounded-2xl border border-border p-7 bg-white dark:bg-neutral-950 flex flex-col justify-between hover:border-neutral-400 transition-colors">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-foreground dark:bg-neutral-900">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-foreground">30, 60 & 90-Day Harvest Forecasting</h3>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-lg leading-relaxed">
                  Direct horizon regression models trained on two years of daily mandi prices, price lags ($t-1, t-7, t-14, t-30$), rolling standard deviations, and cyclical seasonal encodings.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-border/60 flex flex-wrap items-center justify-between gap-4 text-xs">
                <span className="font-mono text-neutral-500">RandomForestRegressor &bull; Holdout MAE ~₹105/q</span>
                <Link to="/forecast" className="font-semibold text-foreground hover:underline inline-flex items-center gap-1">
                  Try Forecaster <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 2: 5-Factor Suitability (Col Span 1) */}
            <div className="rounded-2xl border border-border p-7 bg-white dark:bg-neutral-950 flex flex-col justify-between hover:border-neutral-400 transition-colors">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-foreground dark:bg-neutral-900">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-foreground">5-Factor Suitability Ranking</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Normalized scoring combining Net Profitability (35%), Market Demand (20%), Weather Compatibility (15%), Soil pH (15%), and Historical Stability (15%).
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-border/60">
                <Link to="/recommendations" className="text-xs font-semibold text-foreground hover:underline inline-flex items-center gap-1">
                  Rank Crops <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 3: Cultivation Economics & What-If */}
            <div className="rounded-2xl border border-border p-7 bg-white dark:bg-neutral-950 flex flex-col justify-between hover:border-neutral-400 transition-colors">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-foreground dark:bg-neutral-900">
                  <Calculator className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Profit & What-If Scenarios</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Calculate gross revenue, input expenses (seeds, fertilizer, labor, irrigation), net margin, ROI %, and break-even selling prices per acre.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-border/60">
                <Link to="/profit" className="text-xs font-semibold text-foreground hover:underline inline-flex items-center gap-1">
                  Open Calculator <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 4: Inter-Mandi Matrix */}
            <div className="rounded-2xl border border-border p-7 bg-white dark:bg-neutral-950 flex flex-col justify-between hover:border-neutral-400 transition-colors">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-foreground dark:bg-neutral-900">
                  <Store className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Inter-Mandi Comparison</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Real-time price spreads across 20 APMCs in Gujarat, Andhra Pradesh, Maharashtra, Punjab, and Uttar Pradesh to select optimal delivery points.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-border/60">
                <Link to="/markets" className="text-xs font-semibold text-foreground hover:underline inline-flex items-center gap-1">
                  Compare Mandis <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 5: Volatility & Risk Modeling */}
            <div className="rounded-2xl border border-border p-7 bg-white dark:bg-neutral-950 flex flex-col justify-between hover:border-neutral-400 transition-colors">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-foreground dark:bg-neutral-900">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Price Volatility & Risk Index</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Historical coefficient of variation ($CV = \sigma / \mu$) volatility tiers separating stable staples from volatile high-risk commercial crops.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-border/60">
                <Link to="/risk" className="text-xs font-semibold text-foreground hover:underline inline-flex items-center gap-1">
                  Inspect Volatility <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. How It Works 4-Stage Timeline */}
      <section id="workflow" className="py-20 border-t border-border/80 bg-neutral-50/50 dark:bg-neutral-900/20">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              End-to-End Workflow
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
              From Soil Data to Harvest Decision in Seconds
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="p-6 rounded-xl border border-border bg-white dark:bg-neutral-950 space-y-3">
              <div className="font-mono text-xs font-bold text-neutral-400">01 / INPUTS</div>
              <h4 className="text-base font-bold text-foreground">Select Parameters</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Choose target mandi, season (Kharif, Rabi, Zaid), acreage, soil classification, and pH level.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-xl border border-border bg-white dark:bg-neutral-950 space-y-3">
              <div className="font-mono text-xs font-bold text-neutral-400">02 / FEATURES</div>
              <h4 className="text-base font-bold text-foreground">Feature Engineering</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                System extracts chronological price lags ($t-1, t-7, t-30$), rolling volatility, and seasonal calendar harmonics.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-xl border border-border bg-white dark:bg-neutral-950 space-y-3">
              <div className="font-mono text-xs font-bold text-neutral-400">03 / INFERENCE</div>
              <h4 className="text-base font-bold text-foreground">CPU Regression</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Random Forest models evaluate 30/60/90-day harvest horizons and construct 80% empirical uncertainty intervals.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-6 rounded-xl border border-border bg-white dark:bg-neutral-950 space-y-3">
              <div className="font-mono text-xs font-bold text-neutral-400">04 / AUDIT</div>
              <h4 className="text-base font-bold text-foreground">Rank & Export</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Review ranked suitability scores, profit projections, and download formula-safe CSV audit reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Platform Capabilities Counters */}
      <section className="py-16 border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-foreground font-mono">
                <AnimatedNumber value={146000} duration={1200} />
              </div>
              <div className="text-xs text-muted-foreground font-medium">Historical Daily Prices</div>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-foreground font-mono">
                <AnimatedNumber value={10} duration={800} />
              </div>
              <div className="text-xs text-muted-foreground font-medium">Supported Commodities</div>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-foreground font-mono">
                <AnimatedNumber value={20} duration={800} />
              </div>
              <div className="text-xs text-muted-foreground font-medium">Simulated Mandis (5 States)</div>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-foreground font-mono">
                <AnimatedNumber value={4} duration={800} />
              </div>
              <div className="text-xs text-muted-foreground font-medium">Regional Languages</div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final High-Contrast CTA */}
      <section className="py-20 border-t border-border/80 bg-neutral-900 text-white dark:bg-neutral-900">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl text-center space-y-6">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Better insights. Smarter harvests.
          </h2>
          <p className="text-sm sm:text-base text-neutral-300 max-w-xl mx-auto leading-relaxed">
            Eliminate agricultural price volatility uncertainty with transparent, CPU-trained machine learning and agro-climatic decision support.
          </p>
          <div className="pt-2 flex justify-center">
            <Link to="/dashboard">
              <Button size="lg" className="bg-white text-black hover:bg-neutral-200">
                <span>Launch AgriPredict AI Workspace</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Minimalist Editorial Footer */}
      <footer className="border-t border-border py-12 bg-white text-xs text-muted-foreground dark:bg-neutral-950">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <AgriLogo />
              <p className="text-xs text-muted-foreground max-w-sm">
                Problem Statement PS-9: Intelligent Crop Price Prediction and Forecasting for Crop Selection.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-medium text-foreground">
              <Link to="/dashboard" className="hover:underline">Dashboard</Link>
              <Link to="/forecast" className="hover:underline">Forecasting</Link>
              <Link to="/recommendations" className="hover:underline">Crop Selection</Link>
              <Link to="/profit" className="hover:underline">Profit Calculator</Link>
              <Link to="/model-performance" className="hover:underline">Model Metrics</Link>
              <Link to="/settings" className="hover:underline">Settings</Link>
            </div>
          </div>

          <div className="pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-muted-foreground">
            <div>
              &copy; 2026 AgriPredict AI. Built for hackathon demonstration.
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
              <span>Synthetic Data / Demo Mode &bull; Deterministic results &bull; Not for real financial trading.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
