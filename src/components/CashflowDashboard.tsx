'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  calculateCashflowReport,
  validateDataset,
  type CashflowDataset,
} from '@/lib/cashflow-engine'
import { createSeedData } from '@/lib/seed-data'
import { CashflowChart } from './CashflowChart'
import { CashRescueStrip } from './CashRescueStrip'
import { ClientMarginTable } from './ClientMarginTable'
import { KpiCards } from './KpiCards'
import { LedgerTable } from './LedgerTable'
import { ScenarioBanner } from './ScenarioBanner'
import { WhatIfPanel } from './WhatIfPanel'

const STORAGE_KEY = 'northstar-cashflow-demo-v1'

interface CashflowDashboardProps {
  readonly initialData: CashflowDataset
}

function cloneDataset(source: CashflowDataset): CashflowDataset {
  return {
    company: { ...source.company },
    clients: source.clients.map((client) => ({ ...client })),
    invoices: source.invoices.map((invoice) => ({ ...invoice })),
    bills: source.bills.map((bill) => ({ ...bill })),
  }
}

export function CashflowDashboard({ initialData }: CashflowDashboardProps) {
  const [dataset, setDataset] = useState<CashflowDataset>(() => cloneDataset(initialData))
  const [topClientLateDays, setTopClientLateDays] = useState(0)
  const [accelerateOverdueDays, setAccelerateOverdueDays] = useState(0)
  const [resetStatus, setResetStatus] = useState<string | null>(null)
  const hasHydratedRef = useRef(false)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Hydrate persisted sandbox state after mount to prevent SSR hydration mismatch.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as CashflowDataset
        validateDataset(parsed)
        setDataset(parsed)
      }
    } catch {
      try {
        window.localStorage.removeItem(STORAGE_KEY)
      } catch {
        // Ignore storage errors in restricted browsing modes.
      }
      setDataset(createSeedData())
    } finally {
      hasHydratedRef.current = true
    }
  }, [])

  // Persist subsequent mutations to localStorage.
  useEffect(() => {
    if (!hasHydratedRef.current) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset))
    } catch {
      // Ignore quota or privacy-mode storage errors.
    }
  }, [dataset])

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const baselineReport = useMemo(
    () => calculateCashflowReport(dataset),
    [dataset],
  )

  const report = useMemo(
    () =>
      calculateCashflowReport(dataset, {
        topClientLateDays,
        accelerateOverdueDays,
      }),
    [dataset, topClientLateDays, accelerateOverdueDays],
  )

  const topClientName = useMemo(() => {
    if (!report.topClientId) return 'Top Client'
    return (
      dataset.clients.find((client) => client.id === report.topClientId)?.name ??
      'Top Client'
    )
  }, [dataset.clients, report.topClientId])

  const handleToggleInvoicePaid = useCallback((invoiceId: string) => {
    setDataset((prev) => ({
      ...prev,
      invoices: prev.invoices.map((invoice) =>
        invoice.id === invoiceId
          ? {
              ...invoice,
              paidDate: invoice.paidDate === null ? prev.company.asOfDate : null,
            }
          : invoice,
      ),
    }))
  }, [])

  const handleMarkInvoicePaid = useCallback((invoiceId: string) => {
    setDataset((prev) => ({
      ...prev,
      invoices: prev.invoices.map((invoice) =>
        invoice.id === invoiceId && invoice.paidDate === null
          ? { ...invoice, paidDate: prev.company.asOfDate }
          : invoice,
      ),
    }))
  }, [])

  const handleToggleBillPaid = useCallback((billId: string) => {
    setDataset((prev) => ({
      ...prev,
      bills: prev.bills.map((bill) =>
        bill.id === billId
          ? {
              ...bill,
              paidDate: bill.paidDate === null ? prev.company.asOfDate : null,
            }
          : bill,
      ),
    }))
  }, [])

  const handleResetSliders = useCallback(() => {
    setTopClientLateDays(0)
    setAccelerateOverdueDays(0)
  }, [])

  const handleResetDemo = useCallback(() => {
    const freshSeed = createSeedData()
    setDataset(freshSeed)
    setTopClientLateDays(0)
    setAccelerateOverdueDays(0)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(freshSeed))
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
    setResetStatus('Demo data reset to baseline scenario.')
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current)
    }
    resetTimerRef.current = setTimeout(() => {
      setResetStatus(null)
    }, 3500)
  }, [])

  return (
    <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <ScenarioBanner
        company={dataset.company}
        accrualNetProfit={report.margins.accrualNetProfit}
        grossMarginPct={report.margins.overallGrossMarginPct}
        resetStatus={resetStatus}
        onResetDemo={handleResetDemo}
      />

      <KpiCards report={report} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <CashflowChart
            weeklyForecast={report.weeklyForecast}
            minimumCashTrough={report.minimumCashTrough}
          />
        </div>
        <div className="lg:col-span-4">
          <WhatIfPanel
            topClientName={topClientName}
            overdueAr={report.receivables.overdueAr}
            topClientLateDays={topClientLateDays}
            accelerateOverdueDays={accelerateOverdueDays}
            baselineTroughAmount={baselineReport.minimumCashTrough.amount}
            baselineTroughWeek={baselineReport.minimumCashTrough.week}
            simulatedTroughAmount={report.minimumCashTrough.amount}
            simulatedTroughWeek={report.minimumCashTrough.week}
            hasShortfall={report.minimumCashTrough.hasShortfall}
            onTopClientLateDaysChange={setTopClientLateDays}
            onAccelerateOverdueDaysChange={setAccelerateOverdueDays}
            onResetSliders={handleResetSliders}
          />
        </div>
      </div>

      <CashRescueStrip
        actions={report.cashRescueActions}
        minimumCashTrough={report.minimumCashTrough}
        onCollectInvoice={handleMarkInvoicePaid}
      />

      <ClientMarginTable clients={report.margins.byClient} />

      <LedgerTable
        asOfDate={dataset.company.asOfDate}
        clients={dataset.clients}
        invoices={dataset.invoices}
        bills={dataset.bills}
        onToggleInvoicePaid={handleToggleInvoicePaid}
        onToggleBillPaid={handleToggleBillPaid}
      />
    </main>
  )
}
