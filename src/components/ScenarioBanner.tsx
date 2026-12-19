'use client'

import { CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react'
import type { CompanyProfile } from '@/lib/cashflow-engine'
import { formatCurrency, formatShortDate } from '@/lib/format'

interface ScenarioBannerProps {
  readonly company: CompanyProfile
  readonly accrualNetProfit: number
  readonly grossMarginPct: number
  readonly resetStatus: string | null
  readonly onResetDemo: () => void
}

export function ScenarioBanner({
  company,
  accrualNetProfit,
  grossMarginPct,
  resetStatus,
  onResetDemo,
}: ScenarioBannerProps) {
  return (
    <header className="rounded-lg border border-[#334155] bg-[#0E1223] px-4 py-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          {/* Line 1: Company title + key accrual baseline pills */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h1 className="text-lg font-semibold tracking-tight text-[#F8FAFC] sm:text-xl">
              {company.name}
            </h1>
            <span className="inline-flex items-center whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#CBD5E1]">
              As of {formatShortDate(company.asOfDate)}
            </span>
            <span className="inline-flex items-center whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#CBD5E1]">
              Opening Cash: {formatCurrency(company.openingCash)}
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#86EFAC]">
              <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
              Accrual Profit: {formatCurrency(accrualNetProfit, true)} ({grossMarginPct.toFixed(1)}% GM)
            </span>
          </div>

          {/* Line 2: Plain-English crisis summary */}
          <p className="line-clamp-2 text-sm leading-snug text-[#CBD5E1]">
            {company.scenarioSummary}
          </p>
        </div>

        {/* Right controls */}
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-2.5 py-1.5 text-xs font-medium text-[#94A3B8]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" aria-hidden="true" />
            Local Sandbox
          </span>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-3 py-1.5 text-sm font-medium text-[#F8FAFC] transition-colors duration-150 hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Reset Demo
          </button>
          <span className="sr-only" aria-live="polite">
            {resetStatus ?? ''}
          </span>
        </div>
      </div>
      {resetStatus && (
        <p className="mt-2 text-xs font-medium text-[#86EFAC]" aria-hidden="true">
          {resetStatus}
        </p>
      )}
    </header>
  )
}
