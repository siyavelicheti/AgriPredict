# AgriPredict AI — UI Component Catalog & Architecture

This document catalogs the reusable primitives, layout components, and data visualization patterns built for the white-first transformation.

---

## 1. Brand Mark & Visual Identity

### `AgriLogo.jsx`
- **Location:** `src/assets/branding/AgriLogo.jsx`
- **Design:** Original geometric vector mark combining an agricultural germination shoot with an upward predictive vector node.
- **Variants:**
  - Standard Mark (`size="default"` - 32×32px)
  - Small Mark (`size="sm"` - 24×24px)
  - With Wordmark (`showText={true}`) — Renders `AgriPredict` in bold black and `AI` in neutral-500.

---

## 2. Core UI Primitives

All components are strictly JavaScript/JSX (`.jsx`) using Tailwind CSS v3 and `class-variance-authority` (`cva`):

| Component | File Path | Variants / Capabilities |
|---|---|---|
| **Button** | `src/components/ui/Button.jsx` | `primary` (solid black), `secondary` (white with border), `outline`, `ghost`, `destructive`. Supports `size` (`sm`, `default`, `lg`, `icon`), `loading` spinner state, and disabled styles. |
| **Card** | `src/components/ui/Card.jsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`. Clean 1px border, subtle shadow, hover transitions. |
| **Badge** | `src/components/ui/Badge.jsx` | `default` (black), `secondary` (neutral gray), `outline`, `positive` (green tint), `warning` (amber tint), `destructive` (red tint), `neutral`. |
| **Input** | `src/components/ui/Input.jsx` | White surface, 1px border, focus ring with minimal black border offset. |
| **Select** | `src/components/ui/Select.jsx` | Native stylized select with custom chevron indicator. |
| **Tabs** | `src/components/ui/Tabs.jsx` | `TabsList` and `TabsTrigger` pills with animated white active indicator. |
| **Skeleton** | `src/components/ui/Skeleton.jsx` | Animated pulsing gray placeholder for asynchronous data loading. |

---

## 3. Layout & Navigation Shell

### `AppShell.jsx`
- **Location:** `src/components/layout/AppShell.jsx`
- **Purpose:** Persistent wrapper for all 10 analytical workspace views.
- **Features:** Houses the collapsible desktop sidebar, sticky glassmorphic top header, mobile navigation drawer, and global `Cmd+K` Command Palette.

### `Sidebar.jsx`
- **Location:** `src/components/layout/Sidebar.jsx`
- **States:** Full expanded width (`248px`) or compact icon-only rail (`72px`).
- **Sections:**
  1. `WORKSPACE`: Dashboard, Price Forecasting, Crop Selection.
  2. `INTELLIGENCE`: Market Comparison, Weather Analysis, Risk Analysis.
  3. `PLANNING`: Profit Calculator, Reports.
  4. `SYSTEM`: Model Performance, Settings.

### `Header.jsx`
- **Location:** `src/components/layout/Header.jsx`
- **Features:** Dynamic hierarchical breadcrumbs (`Workspace > Price Forecasting`), Quick Jump (`⌘K`) trigger, live backend status pill, synthetic demo badge, language selector, and light/dark theme toggle.

### `CommandPalette.jsx`
- **Location:** `src/components/layout/CommandPalette.jsx`
- **Trigger:** Global keydown listener for `Cmd+K` (macOS) / `Ctrl+K` (Windows/Linux) or clicking the header button.
- **Search:** Real-time fuzzy filtering over all 10 platform modules with category grouping, keyboard arrow navigation (`↑`/`↓`), and Enter key routing.

---

## 4. Shared Analytical Components

### `StatusIndicator.jsx`
- **Location:** `src/components/shared/StatusIndicator.jsx`
- **Functionality:** Real-time polling of backend `/ready` and `/health` endpoints. Displays an animated emerald indicator when all 3 Scikit-learn pipelines and PostgreSQL connections are ready, or amber standby indicator.

### `DemoDisclaimer.jsx`
- **Location:** `src/components/shared/DemoDisclaimer.jsx`
- **Functionality:** Prominent compliance pill reminding users: `"Synthetic Data / Demo Mode — All agricultural data and forecasts are synthetic demonstration results"`.

### `AnimatedNumber.jsx`
- **Location:** `src/components/shared/AnimatedNumber.jsx`
- **Functionality:** Smooth requestAnimationFrame-driven numerical counter for KPIs, prices, and metrics.
