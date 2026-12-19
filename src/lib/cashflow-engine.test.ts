import { describe, expect, it } from 'vitest'
import {
  calculateCashflowReport,
  type CashflowDataset,
} from './cashflow-engine'
import { createSeedData, SEED_DATA } from './seed-data'

describe('SEED_DATA ($1.2M B2B SME realistic dataset)', () => {
  it('models a $1.2M annual revenue SME with ~32% overall gross margin that is accrual-profitable', () => {
    const report = calculateCashflowReport(SEED_DATA)

    expect(report.margins.totalRevenue).toBe(1_200_000)
    expect(report.margins.overallGrossMarginPct).toBeCloseTo(32, 1)
    expect(report.margins.isAccrualProfitable).toBe(true)
    expect(report.margins.accrualNetProfit).toBeGreaterThan(100_000)
  })

  it('hits a realistic negative cash trough (~-$18k) in Week 5 due to two overdue Net-60 clients', () => {
    const report = calculateCashflowReport(SEED_DATA)

    expect(report.weeklyForecast).toHaveLength(13)
    expect(report.minimumCashTrough.week).toBe(5)
    expect(report.minimumCashTrough.amount).toBe(-18_400)
    expect(report.minimumCashTrough.hasShortfall).toBe(true)
    expect(report.minimumCashTrough.weeksUntilShortfall).toBe(4)

    // Recovers back to positive cash after overdue receivables clear
    expect(report.weeklyForecast[5].endingCash).toBeGreaterThan(0)
    expect(report.weeklyForecast[12].endingCash).toBeGreaterThan(50_000)
  })

  it('has exactly two overdue Net-60 enterprise invoices driving DSO and Overdue AR', () => {
    const report = calculateCashflowReport(SEED_DATA)

    expect(report.receivables.overdueInvoiceCount).toBe(2)
    expect(report.receivables.overdueAr).toBe(68_000)
    expect(report.receivables.totalOpenAr).toBe(260_000)
    expect(report.receivables.overdueArPct).toBeCloseTo(26.15, 2)
    expect(report.receivables.dsoDays).toBeCloseTo(79.08, 2)
  })

  it('exposes client-level gross margin variance (whale Net-60 client has lowest gross margin)', () => {
    const report = calculateCashflowReport(SEED_DATA)
    const apex = report.margins.byClient.find((c) => c.clientName.includes('Apex'))
    const summit = report.margins.byClient.find((c) => c.clientName.includes('Summit'))

    expect(apex).toBeDefined()
    expect(summit).toBeDefined()
    expect(apex!.revenue).toBe(420_000)
    expect(apex!.grossMarginPct).toBeCloseTo(22.0, 1)
    expect(summit!.grossMarginPct).toBeGreaterThan(40)
  })

  it('returns an independent copy via createSeedData without mutating SEED_DATA', () => {
    const copy = createSeedData()
    expect(copy).toEqual(SEED_DATA)
    expect(copy).not.toBe(SEED_DATA)
    expect(copy.invoices).not.toBe(SEED_DATA.invoices)
  })
})

describe('calculateCashflowReport - What-If stress sliders', () => {
  it('worsens the Week 5 cash trough when the top client pays X days late', () => {
    const baseline = calculateCashflowReport(SEED_DATA)
    const stressed = calculateCashflowReport(SEED_DATA, { topClientLateDays: 30 })

    expect(stressed.topClientId).toBe('client-apex')
    // Apex has a $25,000 invoice due in Week 3 (2026-03-20); +30 days pushes it past Week 5 to Week 8
    expect(stressed.minimumCashTrough.week).toBe(5)
    expect(stressed.minimumCashTrough.amount).toBe(baseline.minimumCashTrough.amount - 25_000)
  })

  it('eliminates the Week 5 cash shortfall when overdue collections are accelerated by 21 days', () => {
    const accelerated = calculateCashflowReport(SEED_DATA, { accelerateOverdueDays: 21 })

    // Both overdue invoices ($38k + $30k = $68k) move from Week 7 into Week 4 (before Week 5 payroll/OpEx)
    expect(accelerated.weeklyForecast[4].endingCash).toBe(-18_400 + 68_000)
    expect(accelerated.minimumCashTrough.hasShortfall).toBe(false)
    expect(accelerated.minimumCashTrough.weeksUntilShortfall).toBeNull()
    expect(accelerated.minimumCashTrough.amount).toBeGreaterThan(0)
  })

  it('clamps accelerated overdue payments so they never land earlier than asOfDate', () => {
    const hyperAccelerated = calculateCashflowReport(SEED_DATA, { accelerateOverdueDays: 365 })

    // Both overdue invoices ($68k) clamp to asOfDate (Week 1)
    const baseline = calculateCashflowReport(SEED_DATA)
    expect(hyperAccelerated.weeklyForecast[0].inflows).toBe(
      baseline.weeklyForecast[0].inflows + 68_000,
    )
  })

  it('combines both What-If sliders deterministically without mutating the input dataset', () => {
    const snapshot = JSON.stringify(SEED_DATA)
    const combined = calculateCashflowReport(SEED_DATA, {
      topClientLateDays: 14,
      accelerateOverdueDays: 28,
    })

    expect(JSON.stringify(SEED_DATA)).toBe(snapshot)
    expect(combined.weeklyForecast).toHaveLength(13)
  })
})

describe('calculateCashflowReport - Cash Rescue actions', () => {
  it('ranks the top 3 plain-English Cash Rescue actions by exact dollar recovery descending', () => {
    const report = calculateCashflowReport(SEED_DATA)

    expect(report.cashRescueActions).toHaveLength(3)
    const [first, second, third] = report.cashRescueActions

    expect(first.dollarRecovery).toBe(38_000)
    expect(first.type).toBe('collect_overdue')
    expect(first.title).toContain('Apex')
    expect(first.projectedTroughAfter).toBe(19_600)
    expect(first.eliminatesShortfall).toBe(true)

    expect(second.dollarRecovery).toBe(30_000)
    expect(second.type).toBe('collect_overdue')
    expect(second.title).toContain('Monarch')
    expect(second.projectedTroughAfter).toBe(11_600)
    expect(second.eliminatesShortfall).toBe(true)

    expect(third.dollarRecovery).toBeGreaterThan(20_000)
    expect(first.dollarRecovery).toBeGreaterThanOrEqual(second.dollarRecovery)
    expect(second.dollarRecovery).toBeGreaterThanOrEqual(third.dollarRecovery)
  })

  it('includes defer_supplier_bill action when supplier bills before trough offer top recovery', () => {
    const customDataset: CashflowDataset = {
      company: {
        name: 'Test Co',
        scenarioSummary: 'Supplier bill squeeze',
        asOfDate: '2026-03-02',
        openingCash: 10_000,
      },
      clients: [{ id: 'c1', name: 'Client One', paymentTermsDays: 30 }],
      invoices: [
        {
          id: 'INV-1',
          clientId: 'c1',
          amount: 25_000,
          directCogs: 15_000,
          issueDate: '2026-02-20',
          dueDate: '2026-03-25', // Week 4
          paidDate: null,
        },
      ],
      bills: [
        {
          id: 'BILL-SUPPLIER',
          vendor: 'Parts Co',
          description: 'Component batch',
          category: 'cogs',
          amount: 16_000,
          dueDate: '2026-03-05', // Week 1 -> pushes cash to -6,000 before Week 4 inflow
          paidDate: null,
        },
      ],
    }

    const report = calculateCashflowReport(customDataset)
    expect(report.minimumCashTrough.week).toBe(1)
    expect(report.minimumCashTrough.amount).toBe(-6_000)

    const deferAction = report.cashRescueActions.find((a) => a.type === 'defer_supplier_bill')
    expect(deferAction).toBeDefined()
    expect(deferAction!.dollarRecovery).toBe(16_000)
    expect(deferAction!.eliminatesShortfall).toBe(true)
  })
})

describe('calculateCashflowReport - Edge cases & input validation', () => {
  it('handles empty invoices and bills gracefully with zeroed percentages', () => {
    const emptyDataset: CashflowDataset = {
      company: {
        name: 'Zero Co',
        scenarioSummary: 'Empty ledger',
        asOfDate: '2026-03-02',
        openingCash: 5_000,
      },
      clients: [{ id: 'c1', name: 'Idle Client', paymentTermsDays: 30 }],
      invoices: [],
      bills: [],
    }

    const report = calculateCashflowReport(emptyDataset)
    expect(report.topClientId).toBeNull()
    expect(report.margins.overallGrossMarginPct).toBe(0)
    expect(report.margins.byClient[0].grossMarginPct).toBe(0)
    expect(report.receivables.dsoDays).toBe(0)
    expect(report.receivables.overdueArPct).toBe(0)
    expect(report.minimumCashTrough.amount).toBe(5_000)
    expect(report.minimumCashTrough.hasShortfall).toBe(false)
    expect(report.cashRescueActions).toEqual([])
  })

  it('correctly handles invoices and bills paid on or after asOfDate vs prior to asOfDate', () => {
    const dataset: CashflowDataset = {
      company: {
        name: 'Settlement Co',
        scenarioSummary: 'Paid date handling',
        asOfDate: '2026-03-02',
        openingCash: 10_000,
      },
      clients: [{ id: 'c1', name: 'Alpha', paymentTermsDays: 30 }],
      invoices: [
        {
          id: 'INV-PAST',
          clientId: 'c1',
          amount: 20_000,
          directCogs: 10_000,
          issueDate: '2026-01-10',
          dueDate: '2026-02-09',
          paidDate: '2026-02-08', // Already in openingCash
        },
        {
          id: 'INV-WEEK1',
          clientId: 'c1',
          amount: 15_000,
          directCogs: 7_500,
          issueDate: '2026-02-01',
          dueDate: '2026-03-03',
          paidDate: '2026-03-04', // Settled during Week 1
        },
        {
          id: 'INV-OVERDUE-DEFAULT',
          clientId: 'c1',
          amount: 8_000,
          directCogs: 4_000,
          issueDate: '2026-01-05',
          dueDate: '2026-02-04', // Overdue without explicit expectedPaymentDate
          paidDate: null,
        },
      ],
      bills: [
        {
          id: 'BILL-PAST',
          vendor: 'Landlord',
          description: 'Feb Rent',
          category: 'opex',
          amount: 4_000,
          dueDate: '2026-02-01',
          paidDate: '2026-02-01', // Already in openingCash
        },
        {
          id: 'BILL-OVERDUE',
          vendor: 'Vendor X',
          description: 'Past due bill',
          category: 'opex',
          amount: 3_000,
          dueDate: '2026-02-25', // Unpaid overdue bill lands in Week 1
          paidDate: null,
        },
        {
          id: 'BILL-PAID-W2',
          vendor: 'Payroll',
          description: 'Payroll',
          category: 'payroll',
          amount: 5_000,
          dueDate: '2026-03-10',
          paidDate: '2026-03-10', // Week 2
        },
      ],
    }

    const report = calculateCashflowReport(dataset)
    // Week 1: +15,000 (INV-WEEK1) - 3,000 (BILL-OVERDUE) = +12,000 -> endingCash 22,000
    expect(report.weeklyForecast[0].inflows).toBe(15_000)
    expect(report.weeklyForecast[0].outflows).toBe(3_000)
    expect(report.weeklyForecast[0].endingCash).toBe(22_000)
    // Week 2: -5,000 (BILL-PAID-W2)
    expect(report.weeklyForecast[1].outflows).toBe(5_000)
    // Default overdue invoice without expectedPaymentDate lands 42 days out (Week 7)
    expect(report.weeklyForecast[6].inflows).toBe(8_000)
  })

  it('throws descriptive validation errors on invalid dates, negative amounts, or negative slider inputs', () => {
    expect(() =>
      calculateCashflowReport({
        ...SEED_DATA,
        company: { ...SEED_DATA.company, asOfDate: 'invalid-date' },
      }),
    ).toThrow(/Invalid ISO date/i)

    expect(() =>
      calculateCashflowReport({
        ...SEED_DATA,
        company: { ...SEED_DATA.company, asOfDate: '2026-02-30' },
      }),
    ).toThrow(/Calendar day does not exist/i)

    expect(() =>
      calculateCashflowReport({
        ...SEED_DATA,
        company: { ...SEED_DATA.company, openingCash: Number.NaN },
      }),
    ).toThrow(/finite/i)

    expect(() =>
      calculateCashflowReport({
        ...SEED_DATA,
        invoices: [
          {
            ...SEED_DATA.invoices[0],
            amount: -100,
          },
        ],
      }),
    ).toThrow(/negative/i)

    expect(() =>
      calculateCashflowReport({
        ...SEED_DATA,
        bills: [
          {
            ...SEED_DATA.bills[0],
            amount: -50,
          },
        ],
      }),
    ).toThrow(/negative/i)

    expect(() =>
      calculateCashflowReport(SEED_DATA, { topClientLateDays: -5 }),
    ).toThrow(/non-negative/i)

    expect(() =>
      calculateCashflowReport(SEED_DATA, { topClientLateDays: Number.NaN }),
    ).toThrow(/finite/i)

    expect(() =>
      calculateCashflowReport(SEED_DATA, { dsoPeriodDays: 0 }),
    ).toThrow(/positive/i)

    expect(() =>
      calculateCashflowReport({
        ...SEED_DATA,
        invoices: [
          {
            ...SEED_DATA.invoices[0],
            clientId: 'unknown-client',
          },
        ],
      }),
    ).toThrow(/unknown client/i)

    expect(() =>
      calculateCashflowReport({
        ...SEED_DATA,
        invoices: [
          {
            ...SEED_DATA.invoices[0],
            issueDate: '2026-03-01',
            dueDate: '2026-02-01',
          },
        ],
      }),
    ).toThrow(/dueDate/i)
  })

  it('excludes unissued future invoices from booked margins and reconciles client openAr with totalOpenAr', () => {
    const withFutureInvoice: CashflowDataset = {
      ...SEED_DATA,
      invoices: [
        ...SEED_DATA.invoices,
        {
          id: 'INV-FUTURE',
          clientId: 'client-summit',
          amount: 20_000,
          directCogs: 10_000,
          issueDate: '2026-03-20', // After asOfDate (2026-03-02)
          dueDate: '2026-04-19',
          paidDate: null,
        },
      ],
    }

    const report = calculateCashflowReport(withFutureInvoice)
    const clientOpenArSum = report.margins.byClient.reduce((sum, c) => sum + c.openAr, 0)

    expect(report.margins.totalRevenue).toBe(1_200_000)
    expect(clientOpenArSum).toBe(report.receivables.totalOpenAr)
  })

  it('does not recommend margin-costly rescues or falsely mark eliminatesShortfall when no baseline shortfall exists', () => {
    const healthy = calculateCashflowReport(SEED_DATA, { accelerateOverdueDays: 21 })
    expect(healthy.minimumCashTrough.hasShortfall).toBe(false)

    const costlyActions = healthy.cashRescueActions.filter(
      (a) => a.type === 'early_pay_discount' || a.type === 'defer_supplier_bill',
    )
    expect(costlyActions).toEqual([])
    for (const action of healthy.cashRescueActions) {
      expect(action.eliminatesShortfall).toBe(false)
    }
  })

  it('never recommends an early-pay discount whose 2% fee deepens a later cash trough', () => {
    const dataset: CashflowDataset = {
      company: {
        name: 'Tight Margin Co',
        scenarioSummary: 'Late trough trap',
        asOfDate: '2026-03-02',
        openingCash: 10_000,
      },
      clients: [{ id: 'c1', name: 'Enterprise Co', paymentTermsDays: 60 }],
      invoices: [
        {
          id: 'INV-BIG',
          clientId: 'c1',
          amount: 100_000,
          directCogs: 70_000,
          issueDate: '2026-02-15',
          dueDate: '2026-04-15', // Week 7
          paidDate: null,
        },
      ],
      bills: [
        {
          id: 'BILL-W5',
          vendor: 'Ops Vendor',
          description: 'April facility',
          category: 'opex',
          amount: 12_000,
          dueDate: '2026-04-01', // Week 5 -> cash -2,000
          paidDate: null,
        },
        {
          id: 'BILL-W8',
          vendor: 'Hardware Supplier',
          description: 'Major component settlement',
          category: 'cogs',
          amount: 99_500,
          dueDate: '2026-04-22', // Week 8 -> baseline cash -1,500; 2% fee on $100k pushes W8 to -3,500!
          paidDate: null,
        },
      ],
    }

    const report = calculateCashflowReport(dataset)
    expect(report.minimumCashTrough.amount).toBe(-2_000)
    expect(
      report.cashRescueActions.find((a) => a.type === 'early_pay_discount'),
    ).toBeUndefined()
  })
})
