# MetricFlow Design System

## Visual direction

MetricFlow uses a restrained indigo SaaS direction: data-first typography, low-contrast surfaces, thin borders, selective elevation, and clear semantic text labels. The design extends React Zen instead of replacing it.

## Brand

- Primary accent: indigo/violet
- Brand mark: an original SVG showing a rising data path inside a rounded square
- Wordmark: MetricFlow
- Attribution: built on open-source analytics
- Favicon: `public/metricflow.svg`

## Color

- Primary: `oklch(59% 0.205 267)`
- Light/dark themes: React Zen theme variables
- Success and danger states remain semantic; icons and text accompany color
- Borders use low-opacity foreground color
- Elevated surfaces use shallow shadow and a thin border

## Typography

- Font family: existing Inter/Zen font stack
- Body: 0.875rem
- Headings: existing Zen heading scale
- Negative tracking is used on major labels and KPI values
- Text wrapping and truncated website names are preserved

## Spacing

- Page padding: 12px mobile, 24px desktop
- Component gaps: 8–24px
- Page header: minimum 104px
- KPI cards: 168px mobile, 188px desktop

## Components

- `Panel`: thin border, restrained radius, low elevation
- `MetricsBar`: joined or separate card layouts
- `MetricCard`: responsive value, previous value and change semantics
- `PageHeader`: consistent title and action hierarchy
- `PageBody`: consistent page width and horizontal padding
- `LoginPage`: split product introduction and authentication form on desktop; form-first mobile layout

## Charts

Existing Chart.js and dashboard components remain authoritative. Chart surfaces use the same panel, border, and text hierarchy. Chart semantic colors should not be the only way to communicate positive or negative outcomes.

## Responsive rules

- 360px and 390px: compact single-column layouts
- 768px: tablet navigation and wrapped controls
- 1024px: desktop split layouts
- 1440px and 1920px: restrained content width and dense analytics readability

## Accessibility

- Visible focus ring
- Semantic headings and form labels
- Password visibility control
- Text labels alongside trend arrows/colors
- Dialog focus and keyboard behavior retained from existing components
- Reduced-motion behavior retained by existing components
