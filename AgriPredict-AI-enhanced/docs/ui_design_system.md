# AgriPredict AI — White-First Design System Specification

## 1. Overview & Aesthetic Philosophy

AgriPredict AI adopts an **ultra-clean, white-first monochromatic design language** engineered to match the standards of high-end venture-backed enterprise AI platforms (drawing inspiration from Apple, Linear, Vercel, Stripe, and Notion). 

Rather than leaning into typical agricultural stereotypes (saturated greens, earthy browns, or cartoonish clip-art) or dark "sci-fi hacker" dashboards, AgriPredict AI treats agricultural economics with the sobriety, rigor, and precision of institutional financial terminals.

### Core Visual Balance
- **~80% White & Off-White Surfaces (`#FFFFFF`, `#FAFAFA`, `#F5F5F5`):** Clean canvas that prioritizes legibility, white space, and focus.
- **~15% Neutral Gray Borders & Accents (`#E5E5E5`, `#D4D4D4`, `#737373`):** High-precision geometric boundaries and subtle hierarchy.
- **~5% Solid Black Contrast Elements (`#000000`, `#0A0A0A`):** High-impact typography, primary action buttons, active navigation states, and focal datapoints.
- **Restrained Semantic Signals:** Limited strictly to stateful indicators (e.g., `#15803D` for positive ROI, `#B91C1C` for negative margins, `#A16207` for medium risk, and `#F59E0B` for the Demo Disclaimer pulse).

---

## 2. Color Palette & CSS Tokens

All colors are expressed as HSL custom properties in `src/index.css` and mapped to Tailwind utilities:

```css
:root {
  /* Surfaces & Canvas */
  --background: 0 0% 100%;             /* #FFFFFF */
  --foreground: 0 0% 3.9%;             /* #0A0A0A */
  --card: 0 0% 100%;                   /* #FFFFFF */
  --card-foreground: 0 0% 3.9%;        /* #0A0A0A */
  --popover: 0 0% 100%;                /* #FFFFFF */
  --popover-foreground: 0 0% 3.9%;     /* #0A0A0A */

  /* Neutral Spectrum */
  --muted: 0 0% 96.1%;                 /* #F5F5F5 */
  --muted-foreground: 0 0% 45.1%;      /* #737373 */
  --secondary: 0 0% 96.1%;             /* #F5F5F5 */
  --secondary-foreground: 0 0% 9%;     /* #171717 */
  --border: 0 0% 89.8%;                /* #E5E5E5 */
  --input: 0 0% 89.8%;                 /* #E5E5E5 */

  /* High-Contrast Interactive */
  --primary: 0 0% 0%;                  /* #000000 (Pure Black) */
  --primary-foreground: 0 0% 98%;      /* #FAFAFA */
  --ring: 0 0% 10%;                    /* #1A1A1A */

  /* Restrained Semantic Accents */
  --positive: 142 76% 36%;             /* #15803D */
  --positive-foreground: 144 80% 98%;
  --warning: 38 92% 50%;               /* #A16207 */
  --warning-foreground: 48 96% 98%;
  --destructive: 0 84.2% 60.2%;        /* #DC2626 */
  --destructive-foreground: 0 0% 98%;
}
```

---

## 3. Typography Scale

AgriPredict AI pairs clean geometric sans-serif for UI chrome and headlines with monospaced tabular numbers for financial figures and agricultural measurements.

- **Primary Typeface:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif`
- **Tabular/Code Typeface:** `JetBrains Mono`, `ui-monospace`, `monospace`
- **Letter Spacing:** Tightened tracking (`tracking-tight` / `-0.02em`) across all headers to produce an editorial aesthetic.
- **Weights:** Regular (400) for body descriptions, Medium (500) for navigation and controls, Semibold (600) for subheads, Bold (700) for key metrics and headlines.

| Element | Class / Token | Purpose |
|---|---|---|
| Display Hero | `text-4xl sm:text-6xl font-bold tracking-tight` | Landing page headline |
| Page Title | `text-2xl sm:text-3xl font-bold tracking-tight` | Workspace page headings |
| Card Title | `text-sm font-semibold tracking-tight` | Module headers |
| Data Value | `text-2xl font-bold font-mono tracking-tight` | Metric numbers and currency |
| Micro Label | `text-[10px] font-bold uppercase tracking-wider` | Section categories & badges |

---

## 4. Elevation, Borders & Glassmorphism

Avoid heavy, fuzzy drop shadows or colorful glows. Use crisp 1px borders and subtle elevation:

- **Subtle Shadow (`shadow-subtle`):** `0 1px 2px 0 rgba(0, 0, 0, 0.04)` for static cards and input containers.
- **Elevated Shadow (`shadow-elevated`):** `0 4px 12px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)` for hover states and active items.
- **Modal Shadow (`shadow-modal`):** `0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)` for the `Cmd+K` Command Palette and tooltips.
- **Glassmorphic App Bar:** `bg-white/90 backdrop-blur-md border-b border-border` ensures scrolling content stays softly blurred underneath the header.

---

## 5. Motion Principles

Motion in AgriPredict AI is purposeful, fast, and restrained:
1. **Duration:** 150ms to 250ms for transitions; 600ms to 800ms for number counting.
2. **Easing:** `cubic-bezier(0.16, 1, 0.3, 1)` (apple-style ease-out).
3. **Number Counting:** Handled via `AnimatedNumber` component using `Intl.NumberFormat` with integer or decimal precision.
4. **Interactive Hover States:** Cards elevate by 2px (`-translate-y-0.5`) with border contrast darkening on hover.
