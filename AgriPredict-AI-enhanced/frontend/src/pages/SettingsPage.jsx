import React from 'react'
import { useTranslation } from 'react-i18next'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const { theme, toggleTheme } = useTheme()

  const languages = [
    { code: 'en', label: 'English (Default)', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  ]

  const handleLanguageChange = (code) => {
    i18n.changeLanguage(code)
    localStorage.setItem('agri_language', code)
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Page Header */}
      <div className="pb-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {t('nav.settings')} & Preferences
          </h1>
          <Badge variant="outline">Configuration</Badge>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Configure interface language, appearance theme, and inspect standardized agricultural measurement units.
        </p>
      </div>

      <div className="space-y-6">
        {/* Language Localization Cards */}
        <Card>
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle>Regional Language & Localization</CardTitle>
            <CardDescription>
              Select your primary language. Translations are locally embedded for full offline access.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {languages.map((lang) => {
                const isActive = i18n.language === lang.code
                return (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`p-4 rounded-xl border text-left flex items-center justify-between text-xs transition-all ${
                      isActive
                        ? 'border-black bg-neutral-100 font-bold text-foreground dark:border-white dark:bg-neutral-900 shadow-2xs'
                        : 'border-border bg-white hover:bg-neutral-50 text-neutral-600 dark:bg-neutral-950 dark:hover:bg-neutral-900/50 dark:text-neutral-300'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-foreground text-sm">{lang.native}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">{lang.label}</div>
                    </div>
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-black dark:bg-white" />
                    )}
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Appearance Settings */}
        <Card>
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle>Theme Appearance</CardTitle>
            <CardDescription>
              White-First monochromatic design is default. Dark mode is preserved as an optional preference.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <div className="grid grid-cols-2 gap-4 max-w-sm">
              <button
                onClick={() => theme === 'dark' && toggleTheme()}
                className={`p-4 rounded-xl border text-left space-y-2 transition-all ${
                  theme === 'light'
                    ? 'border-black bg-neutral-100 dark:border-white shadow-2xs font-bold'
                    : 'border-border bg-white text-muted-foreground hover:bg-neutral-50'
                }`}
              >
                <Sun className="w-5 h-5 text-neutral-800" />
                <div className="text-xs font-semibold text-foreground">White Theme (Default)</div>
                <div className="text-[11px] text-muted-foreground">High contrast editorial surface</div>
              </button>

              <button
                onClick={() => theme === 'light' && toggleTheme()}
                className={`p-4 rounded-xl border text-left space-y-2 transition-all ${
                  theme === 'dark'
                    ? 'border-white bg-neutral-900 text-white shadow-2xs font-bold'
                    : 'border-border bg-white text-muted-foreground hover:bg-neutral-50 dark:bg-neutral-950'
                }`}
              >
                <Moon className="w-5 h-5 text-neutral-400" />
                <div className="text-xs font-semibold text-foreground">Dark Theme</div>
                <div className="text-[11px] text-muted-foreground">Low-light OLED contrast</div>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Standard Agricultural Measurement Units */}
        <Card>
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle>Standardized Units & Conventions</CardTitle>
            <CardDescription>Standard Indian agricultural and economic units utilized throughout the application.</CardDescription>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-50 border-b border-border text-muted-foreground font-semibold dark:bg-neutral-900/60 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Metric / Dimension</th>
                  <th className="py-3 px-4">Standardized Unit</th>
                  <th className="py-3 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-mono">
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold">Commodity Price</td>
                  <td className="py-3 px-4 text-foreground font-bold">₹ / quintal (INR)</td>
                  <td className="py-3 px-4 font-sans text-muted-foreground">Standard 100 kg weight metric</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold">Cultivated Land</td>
                  <td className="py-3 px-4 text-foreground font-bold">Acres (ac)</td>
                  <td className="py-3 px-4 font-sans text-muted-foreground">Standard parcel area</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold">Crop Yield</td>
                  <td className="py-3 px-4 text-foreground font-bold">quintals / acre</td>
                  <td className="py-3 px-4 font-sans text-muted-foreground">Expected harvested output per unit area</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold">Cultivation Costs</td>
                  <td className="py-3 px-4 text-foreground font-bold">₹ / acre (INR)</td>
                  <td className="py-3 px-4 font-sans text-muted-foreground">Total seed, fertilizer, labor, irrigation costs</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold">Precipitation</td>
                  <td className="py-3 px-4 text-foreground font-bold">Millimeters (mm)</td>
                  <td className="py-3 px-4 font-sans text-muted-foreground">24-hour daily rainfall depth</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold">Temperature</td>
                  <td className="py-3 px-4 text-foreground font-bold">Celsius (°C)</td>
                  <td className="py-3 px-4 font-sans text-muted-foreground">Ambient temperature range</td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
