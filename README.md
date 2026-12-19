# SME Cashflow, Invoicing & Margin Tracker

An executive cashflow, invoicing, and margin decision engine built as an MBA portfolio project. The application demonstrates the core law of SME finance: **profitable businesses don't fail from lack of revenue—they fail from the timing gap between accrual profit and collected cash.**

---

## 1. Tech Stack

- **Framework:** Next.js (App Router, TypeScript)
- **Styling & UI:** Tailwind CSS + `shadcn/ui`
- **Charts:** Recharts
- **Hosting:** Vercel (one-click, zero-friction live URL)
- **State & Persistence:**
  - **Public Portfolio Demo:** Deterministic, richly seeded TypeScript dataset stored in per-browser client state (`localStorage` + React/Zustand) with a one-click **Reset Demo** button. Loads in `<100ms`, isolates concurrent reviewers, and avoids free-tier database auto-pauses.
  - **Optional Persistence:** Decoupled `supabase/schema.sql` + seed script behind a repository interface so authenticated Postgres persistence can be enabled later without risking the public demo URL.

---

## 2. Week 1–2 MVP Scope

### Week 1: Financial Engine & Core Ledger
- **4 Core Data Entities:**
  - `company_profile` (opening cash balance)
  - `clients`
  - `invoices` (issue date, due date, paid date, amount, linked direct COGS)
  - `expenses_bills` (Direct COGS vs. Fixed OpEx such as payroll/rent, due date, paid date)
- **Pre-Seeded SME Scenario + 2-Line Context Banner:** Models a realistic $1.2M B2B firm that is accrual-profitable (~32% Gross Margin) yet hits a -$18k cash trough in Week 5 because two Net-60 enterprise clients are overdue right before payroll.
- **Fast Live Mutations:** Add/edit invoices and bills, one-click **Mark Paid** (recalculating all KPIs and charts immediately), and **Reset Demo**.

### Week 2: CFO Decision Engine & Portfolio Packaging
- **13-Week Rolling Cashflow Forecast:** Weekly inflows vs. outflows overlaid with cumulative ending cash, visually flagging the red **Cash Trough Week** and contrasting Accrual Profit vs. Cash Position.
- **Interactive "What-If" Stress Panel (2 Sliders):**
  1. *Top client pays X days late* (0–60 days)
  2. *Accelerate overdue collections / tighten terms by X days*
- **Plain-English "Cash Rescue" Strip + Formula Tooltips:** Auto-ranked action callouts quantifying exact trough recovery (e.g., collecting an overdue invoice to eliminate the Week 5 shortfall), plus hover tooltips on every KPI card showing the exact formula and live inputs.
- **Days 13–14 Packaging:** MBA-grade README case study (problem statement, working-capital thesis, financial model assumptions, architecture tradeoffs) and a 90-second Loom walkthrough.

---

## 3. Core Business Metrics

Each KPI card pairs an institutional finance label with a plain-English sublabel:

1. **13-Week Minimum Cash Trough & Runway**
   - *Sublabel:* Lowest projected cash & weeks until shortfall
   - *What it shows:* Current cash, lowest projected weekly cash balance (e.g., `-$18,400 in Week 5`), and weeks until cash turns negative. Accurate even for profitable firms with mid-quarter timing dips.
2. **Days Sales Outstanding (DSO) & Overdue AR**
   - *Sublabel:* Avg. days to collect • $ stuck past due
   - *What it shows:* Collection lag paired with overdue dollar exposure and % of total AR (e.g., `54 days • $64,200 overdue (38%)`).
3. **Client-Level Gross Margin %**
   - *Sublabel:* Revenue minus direct delivery costs — overall & by client
   - *What it shows:* Portfolio Gross Margin % on the headline card and a client ranking underneath to expose high-revenue accounts that quietly bleed margin and cash.

---

## 4. Explicitly Cut from MVP

- User authentication / login wall / RBAC / multi-tenant RLS
- Custom PDF invoice generation
- Automated email or SMS payment reminders
- Plaid / bank feed integrations
- Stripe payment processing
- Tax compliance engines & multi-currency support
- Double-entry general ledger
- CSV bulk import (simple CSV *export* only if ahead of schedule)
- AI forecasting

---

## 5. First Step

Write and unit-test the deterministic 13-week cashflow engine (`src/lib/cashflow-engine.ts`) against the fictional $1.2M SME seed dataset—proving in pure TypeScript that opening cash + AR invoice dates + AP/payroll due dates + direct COGS reconcile to the penny into a profitable business hitting a negative cash trough in Week 5, with all 3 KPIs and both What-If sliders recalculating accurately.
