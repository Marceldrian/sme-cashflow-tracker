export interface CompanyProfile {
  readonly name: string
  readonly scenarioSummary: string
  readonly asOfDate: string
  readonly openingCash: number
}

export interface Client {
  readonly id: string
  readonly name: string
  readonly paymentTermsDays: number
}

export interface Invoice {
  readonly id: string
  readonly clientId: string
  readonly amount: number
  readonly directCogs: number
  readonly issueDate: string
  readonly dueDate: string
  readonly paidDate: string | null
  readonly expectedPaymentDate?: string
}

export type BillCategory = 'cogs' | 'opex' | 'payroll'

export interface Bill {
  readonly id: string
  readonly vendor: string
  readonly description: string
  readonly category: BillCategory
  readonly amount: number
  readonly dueDate: string
  readonly paidDate: string | null
}

export interface CashflowDataset {
  readonly company: CompanyProfile
  readonly clients: readonly Client[]
  readonly invoices: readonly Invoice[]
  readonly bills: readonly Bill[]
}

export interface WhatIfScenario {
  readonly topClientLateDays?: number
  readonly accelerateOverdueDays?: number
  readonly dsoPeriodDays?: number
}

export interface WeeklyCashflowPoint {
  readonly week: number
  readonly startDate: string
  readonly endDate: string
  readonly inflows: number
  readonly outflows: number
  readonly netCashflow: number
  readonly endingCash: number
  readonly isCashCrunch: boolean
}

export interface MinimumCashTrough {
  readonly amount: number
  readonly week: number
  readonly weekStartDate: string
  readonly weekEndDate: string
  readonly hasShortfall: boolean
  readonly weeksUntilShortfall: number | null
}

export interface ReceivablesMetrics {
  readonly dsoDays: number
  readonly totalOpenAr: number
  readonly overdueAr: number
  readonly overdueArPct: number
  readonly overdueInvoiceCount: number
}

export interface ClientMarginMetric {
  readonly clientId: string
  readonly clientName: string
  readonly paymentTermsDays: number
  readonly revenue: number
  readonly directCogs: number
  readonly grossProfit: number
  readonly grossMarginPct: number
  readonly openAr: number
  readonly overdueAr: number
}

export interface MarginMetrics {
  readonly totalRevenue: number
  readonly totalDirectCogs: number
  readonly totalGrossProfit: number
  readonly overallGrossMarginPct: number
  readonly totalOpexAndPayroll: number
  readonly accrualNetProfit: number
  readonly isAccrualProfitable: boolean
  readonly byClient: readonly ClientMarginMetric[]
}

export type CashRescueActionType =
  | 'collect_overdue'
  | 'early_pay_discount'
  | 'defer_supplier_bill'

export interface CashRescueAction {
  readonly id: string
  readonly type: CashRescueActionType
  readonly title: string
  readonly description: string
  readonly dollarRecovery: number
  readonly projectedTroughAfter: number
  readonly eliminatesShortfall: boolean
}

export interface CashflowReport {
  readonly openingCash: number
  readonly topClientId: string | null
  readonly weeklyForecast: readonly WeeklyCashflowPoint[]
  readonly minimumCashTrough: MinimumCashTrough
  readonly receivables: ReceivablesMetrics
  readonly margins: MarginMetrics
  readonly cashRescueActions: readonly CashRescueAction[]
}

const FORECAST_WEEKS = 13
const DAYS_PER_WEEK = 7
const MS_PER_DAY = 86_400_000
const DEFAULT_DSO_PERIOD_DAYS = 365
const DEFAULT_OVERDUE_COLLECTION_LAG_DAYS = 42
const EARLY_PAY_DISCOUNT_RATE = 0.02
const SUPPLIER_DEFERRAL_DAYS = 28
const MAX_RESCUE_ACTIONS = 3
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function roundCurrency(value: number): number {
  const sign = value < 0 ? -1 : 1
  const rounded = (sign * Math.round(Math.abs(value) * 100 + 1e-9)) / 100
  return Object.is(rounded, -0) ? 0 : rounded
}

function toDayNumber(isoDate: string): number {
  if (!ISO_DATE_PATTERN.test(isoDate)) {
    throw new Error(`Invalid ISO date "${isoDate}". Expected YYYY-MM-DD.`)
  }
  const [year, month, day] = isoDate.split('-').map(Number)
  const utcMs = Date.UTC(year, month - 1, day)
  const parsed = new Date(utcMs)
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new Error(`Invalid ISO date "${isoDate}". Calendar day does not exist.`)
  }
  return Math.floor(utcMs / MS_PER_DAY)
}

function fromDayNumber(dayNumber: number): string {
  return new Date(dayNumber * MS_PER_DAY).toISOString().slice(0, 10)
}

function formatUsd(amount: number): string {
  const rounded = Math.round(amount)
  const absFormatted = Math.abs(rounded).toLocaleString('en-US')
  return rounded < 0 ? `-$${absFormatted}` : `$${absFormatted}`
}

function assertUniqueIds(items: readonly { readonly id: string }[], label: string): Set<string> {
  const seen = new Set<string>()
  for (const item of items) {
    if (seen.has(item.id)) {
      throw new Error(`Duplicate ${label} id "${item.id}".`)
    }
    seen.add(item.id)
  }
  return seen
}

function validateScenario(scenario: WhatIfScenario): void {
  const lateDays = scenario.topClientLateDays ?? 0
  const accelDays = scenario.accelerateOverdueDays ?? 0
  const dsoDays = scenario.dsoPeriodDays ?? DEFAULT_DSO_PERIOD_DAYS

  if (!Number.isFinite(lateDays) || !Number.isFinite(accelDays) || !Number.isFinite(dsoDays)) {
    throw new Error('What-If scenario inputs must be finite numbers.')
  }
  if (lateDays < 0 || accelDays < 0) {
    throw new Error('What-If slider days must be non-negative.')
  }
  if (dsoDays <= 0) {
    throw new Error('DSO period days must be positive.')
  }
}

export function validateDataset(
  dataset: CashflowDataset,
  scenario: WhatIfScenario = {},
): void {
  toDayNumber(dataset.company.asOfDate)
  if (!Number.isFinite(dataset.company.openingCash)) {
    throw new Error('Opening cash must be a finite number.')
  }
  validateScenario(scenario)

  const clientIds = assertUniqueIds(dataset.clients, 'client')
  for (const client of dataset.clients) {
    if (!Number.isFinite(client.paymentTermsDays) || client.paymentTermsDays < 0) {
      throw new Error(`Client "${client.id}" paymentTermsDays must be finite and non-negative.`)
    }
  }

  assertUniqueIds(dataset.invoices, 'invoice')
  for (const inv of dataset.invoices) {
    if (!clientIds.has(inv.clientId)) {
      throw new Error(`Invoice "${inv.id}" references unknown client "${inv.clientId}".`)
    }
    if (!Number.isFinite(inv.amount) || !Number.isFinite(inv.directCogs)) {
      throw new Error(`Invoice "${inv.id}" amount and directCogs must be finite numbers.`)
    }
    if (inv.amount < 0 || inv.directCogs < 0) {
      throw new Error(`Invoice "${inv.id}" cannot have a negative amount or COGS.`)
    }
    const issueDay = toDayNumber(inv.issueDate)
    if (toDayNumber(inv.dueDate) < issueDay) {
      throw new Error(`Invoice "${inv.id}" dueDate cannot precede issueDate.`)
    }
    if (inv.paidDate !== null && toDayNumber(inv.paidDate) < issueDay) {
      throw new Error(`Invoice "${inv.id}" paidDate cannot precede issueDate.`)
    }
    if (inv.expectedPaymentDate !== undefined) toDayNumber(inv.expectedPaymentDate)
  }

  assertUniqueIds(dataset.bills, 'bill')
  for (const bill of dataset.bills) {
    if (!Number.isFinite(bill.amount) || bill.amount < 0) {
      throw new Error(`Bill "${bill.id}" cannot have a negative or non-finite amount.`)
    }
    toDayNumber(bill.dueDate)
    if (bill.paidDate !== null) toDayNumber(bill.paidDate)
  }
}

function findTopClientId(
  invoices: readonly Invoice[],
  asOfDay: number,
): string | null {
  const issued = invoices.filter((inv) => toDayNumber(inv.issueDate) <= asOfDay)
  if (issued.length === 0) return null
  const revenueByClient = issued.reduce<Readonly<Record<string, number>>>(
    (acc, inv) => ({
      ...acc,
      [inv.clientId]: roundCurrency((acc[inv.clientId] ?? 0) + inv.amount),
    }),
    {},
  )
  const sorted = Object.entries(revenueByClient).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  )
  return sorted[0]?.[0] ?? null
}

function resolveInvoiceCashDay(
  invoice: Invoice,
  asOfDay: number,
  topClientId: string | null,
  scenario: WhatIfScenario,
): number | null {
  if (invoice.paidDate !== null) {
    const paidDay = toDayNumber(invoice.paidDate)
    return paidDay < asOfDay ? null : paidDay
  }

  const dueDay = toDayNumber(invoice.dueDate)
  const isOverdue = dueDay < asOfDay
  const baseDay =
    invoice.expectedPaymentDate !== undefined
      ? Math.max(asOfDay, toDayNumber(invoice.expectedPaymentDate))
      : isOverdue
        ? asOfDay + DEFAULT_OVERDUE_COLLECTION_LAG_DAYS
        : dueDay

  const topDelay = invoice.clientId === topClientId ? (scenario.topClientLateDays ?? 0) : 0
  const overdueAccel = isOverdue ? (scenario.accelerateOverdueDays ?? 0) : 0
  return Math.max(asOfDay, baseDay + topDelay - overdueAccel)
}

function resolveBillCashDay(bill: Bill, asOfDay: number): number | null {
  if (bill.paidDate !== null) {
    const paidDay = toDayNumber(bill.paidDate)
    return paidDay < asOfDay ? null : paidDay
  }
  return Math.max(asOfDay, toDayNumber(bill.dueDate))
}

function bucketCashByWeek<T extends { readonly amount: number }>(
  items: readonly T[],
  asOfDay: number,
  resolveDay: (item: T) => number | null,
): readonly number[] {
  return items.reduce<readonly number[]>((weeks, item) => {
    const cashDay = resolveDay(item)
    if (cashDay === null) return weeks
    const weekIdx = Math.floor((cashDay - asOfDay) / DAYS_PER_WEEK)
    if (weekIdx < 0 || weekIdx >= FORECAST_WEEKS) return weeks
    return weeks.map((val, idx) => (idx === weekIdx ? roundCurrency(val + item.amount) : val))
  }, Array<number>(FORECAST_WEEKS).fill(0))
}

function buildWeeklyForecast(
  dataset: CashflowDataset,
  topClientId: string | null,
  scenario: WhatIfScenario,
): readonly WeeklyCashflowPoint[] {
  const asOfDay = toDayNumber(dataset.company.asOfDate)
  const inflowByWeek = bucketCashByWeek(dataset.invoices, asOfDay, (inv) =>
    resolveInvoiceCashDay(inv, asOfDay, topClientId, scenario),
  )
  const outflowByWeek = bucketCashByWeek(dataset.bills, asOfDay, (bill) =>
    resolveBillCashDay(bill, asOfDay),
  )

  return inflowByWeek.reduce<{
    readonly runningCash: number
    readonly points: readonly WeeklyCashflowPoint[]
  }>(
    (state, inflows, idx) => {
      const outflows = outflowByWeek[idx]
      const netCashflow = roundCurrency(inflows - outflows)
      const endingCash = roundCurrency(state.runningCash + netCashflow)
      const startDay = asOfDay + idx * DAYS_PER_WEEK
      return {
        runningCash: endingCash,
        points: [
          ...state.points,
          {
            week: idx + 1,
            startDate: fromDayNumber(startDay),
            endDate: fromDayNumber(startDay + DAYS_PER_WEEK - 1),
            inflows,
            outflows,
            netCashflow,
            endingCash,
            isCashCrunch: endingCash < 0,
          },
        ],
      }
    },
    { runningCash: roundCurrency(dataset.company.openingCash), points: [] },
  ).points
}

function computeMinimumCashTrough(
  weeklyForecast: readonly WeeklyCashflowPoint[],
): MinimumCashTrough {
  const minPoint = weeklyForecast.reduce((lowest, point) =>
    point.endingCash < lowest.endingCash ? point : lowest,
  )
  const firstShortfall = weeklyForecast.find((point) => point.endingCash < 0)

  return {
    amount: minPoint.endingCash,
    week: minPoint.week,
    weekStartDate: minPoint.startDate,
    weekEndDate: minPoint.endDate,
    hasShortfall: firstShortfall !== undefined,
    weeksUntilShortfall: firstShortfall !== undefined ? firstShortfall.week - 1 : null,
  }
}

function computeReceivables(
  dataset: CashflowDataset,
  dsoPeriodDays: number,
): ReceivablesMetrics {
  const asOfDay = toDayNumber(dataset.company.asOfDate)
  const lookbackStartDay = asOfDay - dsoPeriodDays
  const issuedInvoices = dataset.invoices.filter(
    (inv) => toDayNumber(inv.issueDate) <= asOfDay,
  )
  const openInvoices = issuedInvoices.filter(
    (inv) => inv.paidDate === null || toDayNumber(inv.paidDate) > asOfDay,
  )
  const overdueInvoices = openInvoices.filter(
    (inv) => toDayNumber(inv.dueDate) < asOfDay,
  )
  const periodCreditSales = roundCurrency(
    issuedInvoices
      .filter((inv) => toDayNumber(inv.issueDate) > lookbackStartDay)
      .reduce((sum, inv) => sum + inv.amount, 0),
  )

  const totalOpenAr = roundCurrency(openInvoices.reduce((sum, inv) => sum + inv.amount, 0))
  const overdueAr = roundCurrency(overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0))
  const overdueArPct = totalOpenAr > 0 ? roundCurrency((overdueAr / totalOpenAr) * 100) : 0
  const dsoDays =
    periodCreditSales > 0
      ? roundCurrency((totalOpenAr / periodCreditSales) * dsoPeriodDays)
      : 0

  return {
    dsoDays,
    totalOpenAr,
    overdueAr,
    overdueArPct,
    overdueInvoiceCount: overdueInvoices.length,
  }
}

function computeClientMargin(
  client: Client,
  issuedInvoices: readonly Invoice[],
  asOfDay: number,
): ClientMarginMetric {
  const clientInvoices = issuedInvoices.filter((inv) => inv.clientId === client.id)
  const revenue = roundCurrency(clientInvoices.reduce((s, i) => s + i.amount, 0))
  const directCogs = roundCurrency(clientInvoices.reduce((s, i) => s + i.directCogs, 0))
  const grossProfit = roundCurrency(revenue - directCogs)
  const grossMarginPct = revenue > 0 ? roundCurrency((grossProfit / revenue) * 100) : 0
  const openInvoices = clientInvoices.filter(
    (i) => i.paidDate === null || toDayNumber(i.paidDate) > asOfDay,
  )
  const openAr = roundCurrency(openInvoices.reduce((s, i) => s + i.amount, 0))
  const overdueAr = roundCurrency(
    openInvoices
      .filter((i) => toDayNumber(i.dueDate) < asOfDay)
      .reduce((s, i) => s + i.amount, 0),
  )

  return {
    clientId: client.id,
    clientName: client.name,
    paymentTermsDays: client.paymentTermsDays,
    revenue,
    directCogs,
    grossProfit,
    grossMarginPct,
    openAr,
    overdueAr,
  }
}

function computeMargins(dataset: CashflowDataset): MarginMetrics {
  const asOfDay = toDayNumber(dataset.company.asOfDate)
  const issuedInvoices = dataset.invoices.filter(
    (inv) => toDayNumber(inv.issueDate) <= asOfDay,
  )
  const byClient = dataset.clients
    .map((client) => computeClientMargin(client, issuedInvoices, asOfDay))
    .sort((a, b) => b.revenue - a.revenue || a.clientId.localeCompare(b.clientId))

  const totalRevenue = roundCurrency(issuedInvoices.reduce((s, i) => s + i.amount, 0))
  const totalDirectCogs = roundCurrency(issuedInvoices.reduce((s, i) => s + i.directCogs, 0))
  const totalGrossProfit = roundCurrency(totalRevenue - totalDirectCogs)
  const overallGrossMarginPct =
    totalRevenue > 0 ? roundCurrency((totalGrossProfit / totalRevenue) * 100) : 0
  const totalOpexAndPayroll = roundCurrency(
    dataset.bills
      .filter((b) => b.category !== 'cogs')
      .reduce((s, b) => s + b.amount, 0),
  )
  const accrualNetProfit = roundCurrency(totalGrossProfit - totalOpexAndPayroll)

  return {
    totalRevenue,
    totalDirectCogs,
    totalGrossProfit,
    overallGrossMarginPct,
    totalOpexAndPayroll,
    accrualNetProfit,
    isAccrualProfitable: accrualNetProfit > 0,
    byClient,
  }
}

function buildOverdueRescueCandidates(
  dataset: CashflowDataset,
  topClientId: string | null,
  scenario: WhatIfScenario,
  baselineTrough: MinimumCashTrough,
  clientNames: Readonly<Record<string, string>>,
): readonly CashRescueAction[] {
  const asOfDay = toDayNumber(dataset.company.asOfDate)
  const troughEndDay = asOfDay + baselineTrough.week * DAYS_PER_WEEK - 1

  return dataset.invoices
    .filter((inv) => {
      if (inv.paidDate !== null || inv.amount <= 0 || toDayNumber(inv.dueDate) >= asOfDay) {
        return false
      }
      const projectedDay = resolveInvoiceCashDay(inv, asOfDay, topClientId, scenario)
      return projectedDay !== null && projectedDay > troughEndDay
    })
    .flatMap((inv) => {
      const simulatedInvoices = dataset.invoices.map((item) =>
        item.id === inv.id ? { ...item, paidDate: dataset.company.asOfDate } : item,
      )
      const newTrough = computeMinimumCashTrough(
        buildWeeklyForecast({ ...dataset, invoices: simulatedInvoices }, topClientId, scenario),
      )
      if (newTrough.amount <= baselineTrough.amount) return []

      const daysLate = asOfDay - toDayNumber(inv.dueDate)
      const clientName = clientNames[inv.clientId] ?? inv.clientId
      const eliminatesShortfall = baselineTrough.hasShortfall && !newTrough.hasShortfall

      return [
        {
          id: `rescue-overdue-${inv.id}`,
          type: 'collect_overdue' as const,
          title: `Collect overdue invoice ${inv.id} from ${clientName} (${daysLate} days past due)`,
          description: `Unlocks ${formatUsd(inv.amount)} immediately and lifts minimum cash from ${formatUsd(baselineTrough.amount)} to ${formatUsd(newTrough.amount)}${eliminatesShortfall ? ' (eliminates shortfall)' : ''}.`,
          dollarRecovery: roundCurrency(inv.amount),
          projectedTroughAfter: newTrough.amount,
          eliminatesShortfall,
        },
      ]
    })
}

function buildEarlyPayCandidate(
  dataset: CashflowDataset,
  topClientId: string | null,
  scenario: WhatIfScenario,
  baselineTrough: MinimumCashTrough,
  clientNames: Readonly<Record<string, string>>,
): readonly CashRescueAction[] {
  if (!baselineTrough.hasShortfall) return []
  const asOfDay = toDayNumber(dataset.company.asOfDate)
  const troughEndDay = asOfDay + baselineTrough.week * DAYS_PER_WEEK - 1

  const candidates = dataset.invoices
    .filter((inv) => {
      if (inv.paidDate !== null || inv.amount <= 0 || toDayNumber(inv.dueDate) < asOfDay) {
        return false
      }
      const projectedDay = resolveInvoiceCashDay(inv, asOfDay, topClientId, scenario)
      return projectedDay !== null && projectedDay > troughEndDay
    })
    .flatMap((target) => {
      const discountedAmount = roundCurrency(target.amount * (1 - EARLY_PAY_DISCOUNT_RATE))
      const simulatedInvoices = dataset.invoices.map((item) =>
        item.id === target.id
          ? { ...item, amount: discountedAmount, paidDate: dataset.company.asOfDate }
          : item,
      )
      const newTrough = computeMinimumCashTrough(
        buildWeeklyForecast({ ...dataset, invoices: simulatedInvoices }, topClientId, scenario),
      )
      if (newTrough.amount <= baselineTrough.amount) return []

      const clientName = clientNames[target.clientId] ?? target.clientId
      const eliminatesShortfall = !newTrough.hasShortfall
      return [
        {
          id: `rescue-earlypay-${target.id}`,
          type: 'early_pay_discount' as const,
          title: `Offer 2% early-pay discount on ${target.id} (${clientName}, due ${target.dueDate})`,
          description: `Pulls ${formatUsd(discountedAmount)} net cash into Week 1 and moves minimum cash to ${formatUsd(newTrough.amount)}${eliminatesShortfall ? ' (eliminates shortfall)' : ''}.`,
          dollarRecovery: discountedAmount,
          projectedTroughAfter: newTrough.amount,
          eliminatesShortfall,
        },
      ]
    })
    .sort(
      (a, b) =>
        b.dollarRecovery - a.dollarRecovery ||
        b.projectedTroughAfter - a.projectedTroughAfter ||
        a.id.localeCompare(b.id),
    )

  return candidates.slice(0, 1)
}

function buildSupplierDeferralCandidate(
  dataset: CashflowDataset,
  topClientId: string | null,
  scenario: WhatIfScenario,
  baselineTrough: MinimumCashTrough,
): readonly CashRescueAction[] {
  if (!baselineTrough.hasShortfall) return []
  const asOfDay = toDayNumber(dataset.company.asOfDate)
  const troughEndDay = asOfDay + baselineTrough.week * DAYS_PER_WEEK - 1
  const forecastEndDay = asOfDay + FORECAST_WEEKS * DAYS_PER_WEEK - 1

  const candidates = dataset.bills
    .filter((bill) => {
      if (bill.paidDate !== null || bill.category === 'payroll' || bill.amount <= 0) return false
      const cashDay = resolveBillCashDay(bill, asOfDay)
      return cashDay !== null && cashDay <= troughEndDay
    })
    .flatMap((target) => {
      const deferredDueDay = toDayNumber(target.dueDate) + SUPPLIER_DEFERRAL_DAYS
      if (deferredDueDay > forecastEndDay) return []
      const deferredDueDate = fromDayNumber(deferredDueDay)
      const simulatedBills = dataset.bills.map((item) =>
        item.id === target.id ? { ...item, dueDate: deferredDueDate } : item,
      )
      const newTrough = computeMinimumCashTrough(
        buildWeeklyForecast({ ...dataset, bills: simulatedBills }, topClientId, scenario),
      )
      if (newTrough.amount <= baselineTrough.amount) return []

      const eliminatesShortfall = !newTrough.hasShortfall
      return [
        {
          id: `rescue-defer-${target.id}`,
          type: 'defer_supplier_bill' as const,
          title: `Extend supplier terms on ${target.vendor} (${target.description}) to ${deferredDueDate}`,
          description: `Preserves ${formatUsd(target.amount)} through Week ${baselineTrough.week} and lifts minimum cash to ${formatUsd(newTrough.amount)}${eliminatesShortfall ? ' (eliminates shortfall)' : ''}.`,
          dollarRecovery: roundCurrency(target.amount),
          projectedTroughAfter: newTrough.amount,
          eliminatesShortfall,
        },
      ]
    })
    .sort(
      (a, b) =>
        b.dollarRecovery - a.dollarRecovery ||
        b.projectedTroughAfter - a.projectedTroughAfter ||
        a.id.localeCompare(b.id),
    )

  return candidates.slice(0, 1)
}

function buildCashRescueActions(
  dataset: CashflowDataset,
  topClientId: string | null,
  scenario: WhatIfScenario,
  minimumCashTrough: MinimumCashTrough,
): readonly CashRescueAction[] {
  const clientNames = dataset.clients.reduce<Readonly<Record<string, string>>>(
    (acc, client) => ({ ...acc, [client.id]: client.name }),
    {},
  )

  return [
    ...buildOverdueRescueCandidates(
      dataset,
      topClientId,
      scenario,
      minimumCashTrough,
      clientNames,
    ),
    ...buildEarlyPayCandidate(
      dataset,
      topClientId,
      scenario,
      minimumCashTrough,
      clientNames,
    ),
    ...buildSupplierDeferralCandidate(
      dataset,
      topClientId,
      scenario,
      minimumCashTrough,
    ),
  ]
    .sort(
      (a, b) =>
        b.dollarRecovery - a.dollarRecovery ||
        b.projectedTroughAfter - a.projectedTroughAfter ||
        a.id.localeCompare(b.id),
    )
    .slice(0, MAX_RESCUE_ACTIONS)
}

export function calculateCashflowReport(
  dataset: CashflowDataset,
  scenario: WhatIfScenario = {},
): CashflowReport {
  validateDataset(dataset, scenario)

  const asOfDay = toDayNumber(dataset.company.asOfDate)
  const topClientId = findTopClientId(dataset.invoices, asOfDay)
  const weeklyForecast = buildWeeklyForecast(dataset, topClientId, scenario)
  const minimumCashTrough = computeMinimumCashTrough(weeklyForecast)
  const receivables = computeReceivables(
    dataset,
    scenario.dsoPeriodDays ?? DEFAULT_DSO_PERIOD_DAYS,
  )
  const margins = computeMargins(dataset)
  const cashRescueActions = buildCashRescueActions(
    dataset,
    topClientId,
    scenario,
    minimumCashTrough,
  )

  return {
    openingCash: roundCurrency(dataset.company.openingCash),
    topClientId,
    weeklyForecast,
    minimumCashTrough,
    receivables,
    margins,
    cashRescueActions,
  }
}
