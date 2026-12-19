'use client'

import { ArrowRight, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { formatCurrency } from '@/lib/format'

interface WhatIfPanelProps {
  readonly topClientName: string
  readonly overdueAr: number
  readonly topClientLateDays: number
  readonly accelerateOverdueDays: number
  readonly baselineTroughAmount: number
  readonly baselineTroughWeek: number
  readonly simulatedTroughAmount: number
  readonly simulatedTroughWeek: number
  readonly hasShortfall: boolean
  readonly onTopClientLateDaysChange: (days: number) => void
  readonly onAccelerateOverdueDaysChange: (days: number) => void
  readonly onResetSliders: () => void
}

export function WhatIfPanel({
  topClientName,
  overdueAr,
  topClientLateDays,
  accelerateOverdueDays,
  baselineTroughAmount,
  baselineTroughWeek,
  simulatedTroughAmount,
  simulatedTroughWeek,
  hasShortfall,
  onTopClientLateDaysChange,
  onAccelerateOverdueDaysChange,
  onResetSliders,
}: WhatIfPanelProps) {
  const hasActiveScenario = topClientLateDays > 0 || accelerateOverdueDays > 0
  const troughDelta = simulatedTroughAmount - baselineTroughAmount

  return (
    <section
      aria-label="What-If stress test panel"
      className="flex h-full flex-col justify-between rounded-lg border border-[#334155] bg-[#0E1223] p-4"
    >
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-[15px] font-semibold text-[#F8FAFC]">
              <SlidersHorizontal className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              What-If Stress Test
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              Drag either lever to stress-test the 13-week curve live.
            </p>
          </div>

          <button
            type="button"
            onClick={onResetSliders}
            disabled={!hasActiveScenario}
            className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-md border border-transparent px-2 py-1 text-xs font-medium text-[#CBD5E1] transition-colors duration-150 hover:border-[#334155] hover:bg-[#1A1E2F] hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset Sliders
          </button>
        </div>

        {/* Slider 1: Downside stress */}
        <div className="space-y-2 rounded-md border border-[#1E293B] bg-[#1A1E2F]/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="slider-top-client-late"
              className="text-sm font-medium text-[#F8FAFC]"
            >
              Top client pays late
            </label>
            <span className="inline-flex items-center rounded-md border border-[rgba(239,68,68,0.40)] bg-[rgba(239,68,68,0.14)] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#FCA5A5]">
              +{topClientLateDays} days
            </span>
          </div>
          <p className="text-xs text-[#94A3B8]">
            Delays open invoices from <span className="text-[#CBD5E1]">{topClientName}</span>
          </p>
          <input
            id="slider-top-client-late"
            type="range"
            min={0}
            max={60}
            step={5}
            value={topClientLateDays}
            aria-valuetext={`${topClientLateDays} days late`}
            onChange={(event) => onTopClientLateDaysChange(Number(event.target.value))}
            className="min-h-[44px] w-full cursor-pointer accent-[#EF4444] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E1223]"
          />
          <div className="flex justify-between font-mono text-[11px] tabular-nums text-[#94A3B8]">
            <span>0d (base)</span>
            <span>+30d</span>
            <span>+60d</span>
          </div>
        </div>

        {/* Slider 2: Upside working-capital lever */}
        <div className="space-y-2 rounded-md border border-[#1E293B] bg-[#1A1E2F]/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="slider-accelerate-overdue"
              className="text-sm font-medium text-[#F8FAFC]"
            >
              Accelerate overdue collections
            </label>
            <span className="inline-flex items-center rounded-md border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#86EFAC]">
              {accelerateOverdueDays} days faster
            </span>
          </div>
          <p className="text-xs text-[#94A3B8]">
            Pulls forward <span className="font-mono tabular-nums text-[#CBD5E1]">{formatCurrency(overdueAr)}</span> in overdue AR
          </p>
          <input
            id="slider-accelerate-overdue"
            type="range"
            min={0}
            max={45}
            step={1}
            value={accelerateOverdueDays}
            aria-valuetext={`${accelerateOverdueDays} days faster`}
            onChange={(event) => onAccelerateOverdueDaysChange(Number(event.target.value))}
            className="min-h-[44px] w-full cursor-pointer accent-[#22C55E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E1223]"
          />
          <div className="flex justify-between font-mono text-[11px] tabular-nums text-[#94A3B8]">
            <span>0d (base)</span>
            <span>21d</span>
            <span>45d</span>
          </div>
        </div>
      </div>

      {/* Live Impact Footer */}
      <div className="mt-4 rounded-md border border-[#334155] bg-[#1A1E2F] p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
          Simulated Minimum Cash Trough
        </p>
        <div className="mt-2 flex items-center justify-between gap-2 font-mono text-sm tabular-nums">
          <div>
            <p className="text-[11px] text-[#94A3B8]">Base (W{baselineTroughWeek})</p>
            <p className={baselineTroughAmount < 0 ? 'font-semibold text-[#FCA5A5]' : 'font-semibold text-[#86EFAC]'}>
              {formatCurrency(baselineTroughAmount)}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
          <div className="text-right">
            <p className="text-[11px] text-[#94A3B8]">Simulated (W{simulatedTroughWeek})</p>
            <p className={hasShortfall ? 'font-semibold text-[#FCA5A5]' : 'font-semibold text-[#86EFAC]'}>
              {formatCurrency(simulatedTroughAmount)}
            </p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-[#334155] pt-2 text-xs">
          <span className="text-[#94A3B8]">Net trough impact</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              troughDelta > 0
                ? 'text-[#86EFAC]'
                : troughDelta < 0
                  ? 'text-[#FCA5A5]'
                  : 'text-[#CBD5E1]'
            }`}
          >
            {troughDelta === 0
              ? 'No change ($0)'
              : formatCurrency(troughDelta, true)}
          </span>
        </div>
      </div>
    </section>
  )
}
