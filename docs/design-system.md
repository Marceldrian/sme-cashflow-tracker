# Design System — Northstar Precision Systems LLC (SME Cashflow, Invoicing & Margin Tracker)

**Visual Direction:** Institutional B2B Fintech Executive Terminal (*Minimalism & Swiss Style*, dense dashboard scale `8/10`, low visual variance `3/10`, subtle functional motion `2/10`).
**Design Goal:** Pass a 60–90 second MBA portfolio / CFO scan. The user must grasp in under 5 seconds that a profitable `$1.2M` SME (`32.0%` gross margin) is heading for a `-$18,400` Week 5 cash crunch—and watch it resolve live via 2 stress sliders or one-click `Mark Paid` toggles.

---

## 1. Theme Choice & Color Palette

### Theme Decision: Dark Mode Default (No Theme Toggle in MVP)
- **Why Dark Default:** High-contrast dark obsidian surfaces (`#020617` / `#0E1223`) make semantic liquidity signals—**crimson cash shortfall (`#EF4444`)** and **emerald cash recovery (`#22C55E`)**—immediately unmistakable during a 60-second review, and visually separate an executive CFO tool from generic white-card CRUD apps.
- **No Blur/Glassmorphism:** Rely strictly on crisp `1px` borders (`#334155`) and tonal surface elevation (`#020617` → `#0E1223` → `#1A1E2F`).

### Semantic Design Tokens (CSS Custom Properties)

```css
:root {
  /* Surfaces */
  --bg-canvas: #020617;          /* Page background (Slate-950) */
  --bg-surface: #0E1223;         /* Primary card & table surface */
  --bg-surface-muted: #1A1E2F;   /* Recessed panels, table headers, tooltip bg */
  --bg-surface-hover: #1E293B;   /* Interactive row & button hover */

  /* Borders & Focus */
  --border-subtle: #1E293B;      /* Hairline dividers & chart gridlines */
  --border-default: #334155;     /* Card & input 1px crisp borders */
  --ring-focus: #38BDF8;         /* Visible WCAG AA keyboard focus ring */

  /* Text Hierarchy (All >= 4.5:1 against --bg-surface) */
  --text-primary: #F8FAFC;       /* Headings, KPI figures, table primary cells (17.5:1) */
  --text-secondary: #CBD5E1;     /* Body copy, sublabels, descriptions (12.1:1) */
  --text-muted: #94A3B8;         /* Metadata, axis ticks, column headers (6.7:1) */

  /* Semantic Financial States */
  --status-positive: #22C55E;          /* Cash recovery, healthy margin (>35%), paid */
  --status-positive-bg: rgba(34, 197, 94, 0.12);
  --status-positive-border: rgba(34, 197, 94, 0.35);

  --status-danger: #EF4444;            /* Cash trough (<$0), overdue AR, crunch band */
  --status-danger-bg: rgba(239, 68, 68, 0.14);
  --status-danger-border: rgba(239, 68, 68, 0.40);

  --status-warning: #F59E0B;           /* Low margin whale (<25%), elevated DSO, open AR */
  --status-warning-bg: rgba(245, 158, 11, 0.12);
  --status-warning-border: rgba(245, 158, 11, 0.35);

  --status-info: #38BDF8;              /* Cumulative cash line, active tabs, slider fill */
  --status-info-bg: rgba(56, 189, 248, 0.12);

  /* Chart-Specific Series */
  --chart-inflow: #22C55E;             /* Weekly inflows bar (75% opacity) */
  --chart-outflow: #64748B;            /* Weekly outflows bar (neutral slate; keeps red exclusive to shortfalls) */
  --chart-cash-line: #38BDF8;          /* Cumulative ending cash line */
  --chart-trough-zone: rgba(239, 68, 68, 0.14);
}
```

---

## 2. Typography & Numeric Discipline

- **Primary UI Font (`--font-sans`):** `IBM Plex Sans` (weights `400`, `500`, `600`, `700`) via `next/font/google` — institutional banking legibility.
- **Data / Financial Figures Font (`--font-mono`):** `Fira Code` (weights `400`, `500`, `600`) via `next/font/google` — crisp numeric alignment.
- **Mandatory Tabular Rule:** Every currency amount, percentage, DSO day count, and date uses `font-mono tabular-nums`. All numeric table columns are **right-aligned** (`text-right`).

| Role | Font | Size / Line-Height | Weight | Usage |
|------|------|--------------------|--------|-------|
| Page Title | IBM Plex Sans | `20px / 1.3` (`text-xl`) | `600` | `Northstar Precision Systems LLC` |
| Section Heading | IBM Plex Sans | `15px / 1.4` (`text-[15px]`) | `600` | Chart title, Stress Panel, Ledger tabs |
| KPI Headline Figure | Fira Code | `30px / 1.15` (`text-3xl`) | `600` | `-$18,400`, `79.1d`, `32.0%` |
| KPI Institutional Label | IBM Plex Sans | `12px / 1.3` (`text-xs uppercase tracking-wider`) | `600` | `13-WEEK MIN CASH TROUGH` |
| KPI Plain-English Sublabel | IBM Plex Sans | `13px / 1.35` (`text-[13px]`) | `400` | 5-word sublabel in `--text-muted` |
| Body / Banner Copy | IBM Plex Sans | `14px / 1.5` (`text-sm`) | `400` | Scenario summary, Cash Rescue copy |
| Table Cell / Badge | IBM Plex Sans / Fira Code | `13px / 1.4` (`text-[13px]`) | `400–500` | Ledger rows, status pills |

---

## 3. Spacing, Grid & Layout Hierarchy

### Dense Dashboard Spacing Scale (`density: 8/10`)
- `--space-xs: 2px` | `--space-sm: 4px` | `--space-md: 8px` | `--space-lg: 12px` | `--space-xl: 16px` | `--space-2xl: 24px` | `--space-3xl: 32px`
- **Container:** Single-column executive workspace (`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5`). **No left sidebar**—all screen width belongs to financial data.
- **Card Styling:** `bg-[#0E1223] border border-[#334155] rounded-lg p-4` (sharp `8px` radius, zero decorative drop shadows).

### Page Vertical Hierarchy (Top → Bottom)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ 1. TOP SCENARIO CONTEXT BANNER (2 lines max)            [Local Demo] [Reset] │
├─────────────────────────┬─────────────────────────┬──────────────────────────┤
│ 2. KPI CARD 1           │ KPI CARD 2              │ KPI CARD 3               │
│ 13-Week Min Cash Trough │ DSO & Overdue AR        │ Client Gross Margin %    │
├─────────────────────────┴─────────────────────────┴──────────────────────────┤
│ 3. 13-WEEK ROLLING CASHFLOW CHART (8 cols)  │ 4. WHAT-IF STRESS PANEL (4 col)│
│    Recharts ComposedChart + W5 Red Zone     │    2 Sliders + Preset Chips    │
├─────────────────────────────────────────────┴────────────────────────────────┤
│ 5. CASH RESCUE ACTION STRIP (Top 3 ranked cards, 3 equal cols on lg)         │
├──────────────────────────────────────────────────────────────────────────────┤
│ 6A. CLIENT GROSS MARGIN BREAKDOWN (5-row compact bar table)                  │
├──────────────────────────────────────────────────────────────────────────────┤
│ 6B. INVOICES (AR) & BILLS/PAYROLL (AP) LEDGER + One-Click "Mark Paid"        │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Responsive Breakpoints
- **Desktop (`>= 1024px`, `lg:`):** 3-col KPI row; 8/4 split for Chart + Stress Panel; 3-col Cash Rescue strip; full-width tables.
- **Tablet (`768px–1023px`, `md:`):** 3-col KPI row; stacked Chart (full width) → 2-col Stress Panel; 3-col or 2-col Cash Rescue strip.
- **Mobile (`375px–767px`):** Single-column stack; horizontally scrollable ledger wrapper (`overflow-x-auto`) with sticky first column (`Invoice ID`); all touch targets `>= 44×44px`.

---

## 4. Status Badges & Iconography Rules

- **Icon Library:** `lucide-react` SVG icons only (`16px` inline, `14px` inside badges, `aria-hidden="true"` on decorative icons). **Never use emojis as UI icons.**
- **Never Rely on Color Alone:** Every badge pairs color + icon/dot + explicit text label (`whitespace-nowrap`).

| Badge State | Background | Border | Text | Leading Glyph | Usage |
|-------------|------------|--------|------|---------------|-------|
| `Overdue` / `Cash Crunch` | `rgba(239,68,68,0.14)` | `rgba(239,68,68,0.40)` | `#FCA5A5` | `AlertTriangle` | Past-due AR, Week 5 negative trough |
| `Open` / `Low Margin` | `rgba(245,158,11,0.12)` | `rgba(245,158,11,0.35)` | `#FCD34D` | `Clock` | Unpaid current invoice, margin `<25%` |
| `Paid` / `Shortfall Cleared` | `rgba(34,197,94,0.12)` | `rgba(34,197,94,0.35)` | `#86EFAC` | `CheckCircle2` | Settled invoice/bill, positive rescue |
| `Payroll` / `OpEx` / `COGS` | `#1A1E2F` | `#334155` | `#CBD5E1` | None (uppercase pill) | Bill category tags in AP ledger |

---

## 5. Component Specifications (6 Core Modules)

### 5.1 Top 2-Line Scenario Context Banner + One-Click "Reset Demo"
- **Structure:** Elevated strip (`bg-[#0E1223] border border-[#334155] rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3`).
- **Left Content (Strictly 2 Visual Lines on Desktop):**
  - **Line 1:** `Northstar Precision Systems LLC` (semibold `text-slate-50`) · metadata pills: `As of Mar 2, 2026` · `Opening Cash: $44,000` · `Accrual Net Profit: +$144,000` (emerald badge proving accrual profitability).
  - **Line 2:** 1-sentence plain-English crisis summary (`text-sm text-slate-300 line-clamp-2`): *"Profitable $1.2M B2B automation firm (32% gross margin) facing a -$18,400 Week 5 cash trough because $68,000 across two Net-60 enterprise clients is overdue ahead of payroll."*
- **Right Controls:**
  - Recessed badge: `Local Sandbox` (signals isolated per-browser state, no login required).
  - **Reset Demo** button: secondary outline (`border-[#334155] bg-[#1A1E2F] hover:bg-[#1E293B] text-slate-100 min-h-[38px] px-3 text-sm font-medium cursor-pointer focus-visible:ring-2 focus-visible:ring-[#38BDF8]`) with `RotateCcw` icon. Resets `localStorage` ledger mutations and both What-If sliders to `SEED_DATA` in one click, announcing `"Demo data reset"` via an `aria-live="polite"` status region.

### 5.2 Three Headline KPI Cards (Labels + 5-Word Sublabels + Formula Tooltips)
- **Layout:** `grid-cols-1 md:grid-cols-3 gap-4`. Each card has a `2px` top accent bar matching its live status (crimson if shortfall/high overdue, emerald if healthy, neutral/amber otherwise).
- **Card Anatomy:**
  1. Top row: Institutional Label (`text-xs uppercase tracking-wider text-slate-400`) + accessible Formula Info button (`Info` icon, `type="button"`, `aria-label="Show formula for ..."`, opens tooltip on **both hover AND keyboard focus** — never hover-only).
  2. 5-word Plain-English Sublabel directly beneath (`text-[13px] text-slate-400`).
  3. Primary Metric (`text-3xl font-mono font-semibold tabular-nums`) + inline status pill.
  4. Compact footer line with supporting context (`text-xs text-slate-400`).

| KPI Card | Institutional Label | 5-Word Sublabel | Baseline Display (`SEED_DATA`) | Hover/Focus Formula Tooltip (Live Inputs) |
|----------|---------------------|-----------------|-------------------------------|-------------------------------------------|
| **1** | `13-Week Min Cash Trough` | `Lowest cash & shortfall timing` | **`-$18,400`** · Badge: `Week 5 • 4 wks left` (crimson) | `Opening Cash ($44,000) + Cumulative Weekly Inflows - Outflows through Week 5 (Mar 30–Apr 5) = -$18,400` |
| **2** | `DSO & Overdue AR` | `Days to collect • past due` | **`79.1 days`** · `$68,000 overdue (26.2%)` (amber/crimson) | `DSO = (Open AR $260,000 ÷ 12M Sales $1,200,000) × 365 = 79.08d` • `Overdue = $68,000 ÷ $260,000 (2 invoices)` |
| **3** | `Client Gross Margin %` | `Revenue minus direct delivery costs` | **`32.0%`** · Badge: `Lowest: Apex 22.0%` (amber) | `Gross Margin = ($1,200,000 Rev - $816,000 Direct COGS) ÷ $1,200,000 = 32.0%` • `Accrual Net Profit: +$144,000` |

### 5.3 13-Week Rolling Cashflow Forecast Chart (Recharts)
- **Container:** `lg:col-span-8` card (`min-h-[380px]`). Reserve fixed chart height (`h-[300px]`) inside `<ResponsiveContainer width="100%" height={300}>` to prevent Cumulative Layout Shift (`CLS < 0.1`).
- **Header Row:** Title `13-Week Rolling Cashflow Forecast` + inline legend (Inflows bar, Outflows bar, Ending Cash line, Cash Crunch zone) + live status tag (`Week 5 Shortfall: -$18,400` or `All 13 Weeks Positive`).
- **Recharts Configuration (`ComposedChart`):**
  - **X-Axis:** `W1`..`W13` (`#94A3B8`, `12px Fira Code`), tooltip displays exact `startDate – endDate`.
  - **Y-Axis:** Compact USD formatter (`$60k`, `$0`, `-$20k`), subtle dashed horizontal grid (`#1E293B`).
  - **`<ReferenceLine y={0} />`:** `#EF4444`, dashed `4 4`, label `$0 Floor` inside right edge.
  - **`<ReferenceArea />`:** Dynamically wraps `minimumCashTrough.week` (`x1="W5" x2="W5"`) in `rgba(239,68,68,0.14)` whenever `minimumCashTrough.hasShortfall === true`, with top label `Trough: -$18.4k`.
  - **`<Bar dataKey="inflows" />`:** Fill `#22C55E` (`fillOpacity={0.75}`), `radius={[3, 3, 0, 0]}`, `maxBarSize={18}`.
  - **`<Bar dataKey="outflows" />`:** Fill `#64748B` (`fillOpacity={0.65}`), `radius={[3, 3, 0, 0]}`, `maxBarSize={18}`.
  - **`<Line dataKey="endingCash" />`:** `type="monotone"`, stroke `#38BDF8`, `strokeWidth={2.5}`; custom dot renderer renders a `6px` crimson dot (`#EF4444` fill, `#F8FAFC` `2px` ring) on any point where `isCashCrunch === true`, and a `3.5px` `#38BDF8` dot otherwise.
- **Interactive Tooltip:** Dark card (`bg-[#1A1E2F] border border-[#334155] rounded-md p-3 text-xs`) listing Week & date range, `Inflows`, `Outflows`, `Net Flow`, and bold `Ending Cash` (`tabular-nums`), plus a red `Below $0 cash floor` alert line when negative.
- **Accessibility Fallback:** Provide a screen-reader `<p className="sr-only">` summary of the 13-week trajectory and minimum trough week alongside a subtle `"View weekly table"` toggle button for keyboard-only inspection.

### 5.4 Interactive "What-If" Stress Test Panel (Strictly 2 Sliders)
- **Container:** `lg:col-span-4` card alongside the chart so slider drags update the Week 5 red valley in the same viewport.
- **Header:** `What-If Stress Test` + `Reset Sliders` ghost button (enabled when either slider `> 0`).
- **Quick-Demo Scenario Chips (3 compact pills):**
  - `Baseline (0 / 0)`
  - `Stress: Apex +30d` (sets Slider 1 = `30`, Slider 2 = `0` → trough plunges to `-$43,400`)
  - `Rescue: Collect 21d Faster` (sets Slider 1 = `0`, Slider 2 = `21` → trough lifts to `+$18,100`, shortfall eliminated)
- **Slider 1 — Downside Stress:**
  - Label: `Top client pays late` + context tag `Apex Industrial Corp`
  - Control: `<input type="range" min={0} max={60} step={5} />` (`accent-[#EF4444]`, `min-h-[44px]` touch zone, visible focus ring)
  - Live readout: `+0 days` (`font-mono`) + live trough delta badge (e.g., `-$25,000 trough` when `> 0`).
- **Slider 2 — Upside Working-Capital Lever:**
  - Label: `Accelerate overdue collections` + context tag `$68,000 overdue AR`
  - Control: `<input type="range" min={0} max={45} step={1} />` (`accent-[#22C55E]`, `min-h-[44px]` touch zone)
  - Live readout: `0 days faster` (`font-mono`) + live trough delta badge (e.g., `Shortfall cleared` in emerald when `hasShortfall` flips `false`).
- **Live Impact Footer Box:** Compact recessed summary (`bg-[#1A1E2F] rounded-md p-3`) contrasting `Baseline Trough (-$18,400)` vs. `Simulated Trough` with exact dollar delta (`tabular-nums`).

### 5.5 Plain-English "Cash Rescue" Action Strip (Top 3 Ranked Actions)
- **Container:** Full-width section with header `Recommended Cash Rescue Playbook` + live subtitle (`Ranked by exact liquidity unlocked ahead of Week 5`).
- **Grid:** `grid-cols-1 lg:grid-cols-3 gap-3`.
- **Action Card Anatomy:**
  - Top row: Rank pill (`#1`, `#2`, `#3` in `Fira Code`) + Category badge (`Collect Overdue AR`, `2% Early-Pay`, `Supplier Terms`) + right-aligned recovery figure (`+$38,000` in bold `#22C55E font-mono`).
  - Title: 1-line bold plain-English action (`Collect overdue invoice INV-1038 from Apex Industrial Corp (20 days past due)`).
  - Description: 2-line concrete outcome (`Unlocks $38,000 immediately and lifts minimum cash from -$18,400 to $19,600 (eliminates shortfall).`).
  - Bottom outcome chip: `Eliminates shortfall → +$19,600` (emerald) or `Reduces shortfall → -$3,400` (amber).
  - **Optional Direct Action Link:** For `collect_overdue` cards, include a compact `"Mark INV-1038 Paid →"` ghost button that executes the rescue in one click so reviewers experience the fix directly from the playbook.
- **Resolved State (`!hasShortfall`):** Display a single calm emerald confirmation strip (`Cash Shortfall Eliminated — All 13 weeks stay above $0`) while still surfacing any remaining overdue AR collection hygiene actions without shortfall wording.

### 5.6 Client Margin Breakdown + Invoice & Bills Ledger Table
- **6A. Client Gross Margin Breakdown (Compact Ranked Card):**
  - Header: `Client Profitability & Working Capital Exposure` (sorted by 12M revenue descending).
  - Columns: `Client`, `Terms` (`Net-60` / `Net-30`), `12M Revenue`, `Direct COGS`, `Gross Margin %` (number + 80px horizontal bar: amber `<25%`, slate `25–35%`, emerald `>35%`), `Open AR`, `Overdue AR` (crimson text when `> $0`).
  - Visual Story: Row 1 (`Apex Industrial Corp`: `$420,000` rev, `Net-60`, **`22.0%`** amber bar, **`$38,000`** red overdue) contrasts sharply against `Veridian` (`40.0%`), `Harborview` (`41.0%`), and `Summit` (`42.3%`).
- **6B. Invoices (AR) & Bills/Payroll (AP) Ledger:**
  - **Toolbar:** Segmented tabs (`Invoices (AR)` with open count | `Bills & Payroll (AP)` with unpaid count) + Status filter chips (`All`, `Overdue`, `Open`, `Paid`) + `+ Add Invoice` / `+ Add Bill` compact modal/drawer trigger.
  - **Table Styling:** Full-width inside `overflow-x-auto`, sticky `thead` (`bg-[#1A1E2F] text-xs uppercase tracking-wider text-slate-400`), `44px` row height, `1px` `#1E293B` row dividers, subtle `#1E293B/60` row hover.
  - **Invoices Columns:** `Invoice` (`INV-1038`), `Client`, `Issued`, `Due Date`, `Amount` (right), `Direct COGS` (right), `Margin %` (right), `Status` badge, `Action` (**One-click `Mark Paid` button**; toggles to subtle `Paid • Undo` ghost button once settled).
  - **Bills Columns:** `Bill` (`BILL-207`), `Vendor & Description`, `Category` pill (`Payroll` / `OpEx` / `COGS`), `Due Date`, `Amount` (right), `Status` badge, `Action` (**One-click `Mark Paid` / `Undo` toggle**).
  - **Mutation Feedback:** Clicking `Mark Paid` updates client state immediately (`paidDate = '2026-03-02'`), smoothly transitions KPI figures and Recharts bars (`200ms ease-out`, respecting `prefers-reduced-motion: reduce`), and persists to `localStorage`.

---

## 6. Motion, Accessibility & Next.js Implementation Guardrails

- **Motion Discipline (`2/10` subtle):** Transitions `150–200ms ease-out` on hover/badge/chart state updates only. Honor `@media (prefers-reduced-motion: reduce)` by disabling chart animations (`isAnimationActive={!prefersReducedMotion}`).
- **Accessibility Checklist (WCAG 2.2 AA):**
  - Minimum `4.5:1` contrast on all text tokens; `3:1` on chart bars/borders.
  - Visible `2px` `#38BDF8` focus ring (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]`) on every button, tab, slider, and tooltip trigger.
  - Keyboard-accessible formula tooltips (`Enter`/`Space`/focus + `Escape` to dismiss) — zero hover-only critical information.
  - `scroll-padding-top` set if any header becomes sticky so focused controls are never obscured.
- **Next.js App Router Boundary:** Keep `src/app/page.tsx` as a Server Component shell rendering a single `<CashflowDashboard initialData={SEED_DATA} />` Client Component island, keeping `src/lib/cashflow-engine.ts` pure and decoupled from React/browser APIs.
