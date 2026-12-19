'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, Info } from 'lucide-react'
import type { CashflowReport } from '@/lib/cashflow-engine'
import { formatCurrency, formatPercent, formatShortMonthDay } from '@/lib/format'

interface KpiCardsProps {
  readonly report: CashflowReport
}

interface KpiCardConfig {
  readonly id: string
  readonly label: string
  readonly sublabel: string
  readonly value: string
  readonly accentClass: string
  readonly valueClass: string
  readonly badge: {
    readonly text: string
    readonly tone: 'danger' | 'warning' | 'positive'
  }
  readonly footer: string
  readonly formulaTitle: string
  readonly formulaBody: string
}

const BADGE_STYLES: Readonly<Record<'danger' | 'warning' | 'positive', string>> = {
  danger:
    'border-[rgba(239,68,68,0.40)] bg-[rgba(239,68,68,0.14)] text-[#FCA5A5]',
  warning:
    'border-[rgba(245,158,11,0.35)] bg-[rgba(245,158,11,0.12)] text-[#FCD34D]',
  positive:
    'border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] text-[#86EFAC]',
}

function BadgeGlyph({ tone }: { readonly tone: 'danger' | 'warning' | 'positive' }) {
  if (tone === 'danger') {
    return <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
  }
  if (tone === 'warning') {
    return <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
  }
  return <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
}

function buildKpiConfigs(report: CashflowReport): readonly KpiCardConfig[] {
  const { minimumCashTrough, receivables, margins, openingCash } = report
  const lowestClient = [...margins.byClient]
    .filter((client) => client.revenue > 0)
    .sort((a, b) => a.grossMarginPct - b.grossMarginPct)[0]

  const troughTone = minimumCashTrough.hasShortfall ? 'danger' : 'positive'
  const troughBadgeText = minimumCashTrough.hasShortfall
    ? `Week ${minimumCashTrough.week} • ${minimumCashTrough.weeksUntilShortfall ?? 0} wks left`
    : `Positive • Low in Week ${minimumCashTrough.week}`

  const troughRange = `${formatShortMonthDay(minimumCashTrough.weekStartDate)}–${formatShortMonthDay(minimumCashTrough.weekEndDate)}`
  const troughDelta = minimumCashTrough.amount - openingCash

  const dsoTone =
    receivables.overdueArPct >= 20
      ? 'danger'
      : receivables.overdueAr > 0
        ? 'warning'
        : 'positive'

  const marginTone =
    lowestClient && lowestClient.grossMarginPct < 25
      ? 'warning'
      : margins.overallGrossMarginPct >= 35
        ? 'positive'
        : 'warning'

  return [
    {
      id: 'kpi-cash-trough',
      label: '13-Week Min Cash Trough',
      sublabel: 'Lowest cash & shortfall timing',
      value: formatCurrency(minimumCashTrough.amount),
      accentClass: minimumCashTrough.hasShortfall ? 'bg-[#EF4444]' : 'bg-[#22C55E]',
      valueClass: minimumCashTrough.hasShortfall ? 'text-[#FCA5A5]' : 'text-[#86EFAC]',
      badge: {
        text: troughBadgeText,
        tone: troughTone,
      },
      footer: `Opening ${formatCurrency(openingCash)} • Week ${minimumCashTrough.week} (${troughRange})`,
      formulaTitle: '13-Week Cash Trough Formula',
      formulaBody: `Opening Cash (${formatCurrency(openingCash)}) + Cumulative Weekly Net Cashflow (${formatCurrency(troughDelta, true)}) through Week ${minimumCashTrough.week} (${troughRange}) = ${formatCurrency(minimumCashTrough.amount)}.`,
    },
    {
      id: 'kpi-dso-overdue',
      label: 'DSO & Overdue AR',
      sublabel: 'Days to collect • past due',
      value: `${receivables.dsoDays.toFixed(1)} days`,
      accentClass:
        dsoTone === 'danger'
          ? 'bg-[#EF4444]'
          : dsoTone === 'warning'
            ? 'bg-[#F59E0B]'
            : 'bg-[#22C55E]',
      valueClass: 'text-[#F8FAFC]',
      badge: {
        text: `${formatCurrency(receivables.overdueAr)} overdue (${formatPercent(receivables.overdueArPct)})`,
        tone: dsoTone,
      },
      footer: `${receivables.overdueInvoiceCount} overdue invoice${receivables.overdueInvoiceCount === 1 ? '' : 's'} • ${formatCurrency(receivables.totalOpenAr)} total open AR`,
      formulaTitle: 'DSO & Overdue AR Formula',
      formulaBody: `DSO = (Open AR ${formatCurrency(receivables.totalOpenAr)} ÷ 12M Sales ${formatCurrency(margins.totalRevenue)}) × 365 = ${receivables.dsoDays.toFixed(2)}d • Overdue AR = ${formatCurrency(receivables.overdueAr)} ÷ ${formatCurrency(receivables.totalOpenAr)} (${formatPercent(receivables.overdueArPct, 2)}).`,
    },
    {
      id: 'kpi-gross-margin',
      label: 'Client Gross Margin %',
      sublabel: 'Revenue minus direct delivery costs',
      value: formatPercent(margins.overallGrossMarginPct),
      accentClass: marginTone === 'positive' ? 'bg-[#22C55E]' : 'bg-[#F59E0B]',
      valueClass: 'text-[#F8FAFC]',
      badge: {
        text: lowestClient
          ? `Lowest: ${lowestClient.clientName.split(' ')[0]} ${formatPercent(lowestClient.grossMarginPct)}`
          : 'No client revenue',
        tone: marginTone,
      },
      footer: `Gross Profit ${formatCurrency(margins.totalGrossProfit)} • Accrual Net ${formatCurrency(margins.accrualNetProfit, true)}`,
      formulaTitle: 'Gross Margin Formula',
      formulaBody: `Gross Margin = (${formatCurrency(margins.totalRevenue)} Rev − ${formatCurrency(margins.totalDirectCogs)} Direct COGS) ÷ ${formatCurrency(margins.totalRevenue)} = ${formatPercent(margins.overallGrossMarginPct, 2)} • Net Profit after ${formatCurrency(margins.totalOpexAndPayroll)} OpEx/Payroll = ${formatCurrency(margins.accrualNetProfit, true)}.`,
    },
  ]
}

export function KpiCards({ report }: KpiCardsProps) {
  const [openTooltipId, setOpenTooltipId] = useState<string | null>(null)
  const cards = buildKpiConfigs(report)

  return (
    <section aria-label="Headline business metrics" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {cards.map((card) => {
        const isOpen = openTooltipId === card.id
        const tooltipId = `${card.id}-tooltip`

        return (
          <article
            key={card.id}
            className="relative overflow-visible rounded-lg border border-[#334155] bg-[#0E1223] p-4"
            onMouseLeave={() => {
              if (isOpen) setOpenTooltipId(null)
            }}
          >
            {/* 2px semantic top accent bar */}
            <div
              className={`absolute inset-x-0 top-0 h-[2px] rounded-t-lg ${card.accentClass}`}
              aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  {card.label}
                </h2>
                <p className="mt-0.5 text-[13px] text-[#94A3B8]">{card.sublabel}</p>
              </div>

              {/* Keyboard-focusable + hover + click formula tooltip trigger */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  aria-label={`Show formula for ${card.label}`}
                  aria-expanded={isOpen}
                  aria-describedby={isOpen ? tooltipId : undefined}
                  onMouseEnter={() => setOpenTooltipId(card.id)}
                  onFocus={() => setOpenTooltipId(card.id)}
                  onBlur={() => setOpenTooltipId((prev) => (prev === card.id ? null : prev))}
                  onClick={() => setOpenTooltipId((prev) => (prev === card.id ? null : card.id))}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      setOpenTooltipId(null)
                    }
                  }}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors duration-150 hover:border-[#334155] hover:bg-[#1A1E2F] hover:text-[#F8FAFC] focus-visible:border-[#38BDF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <Info className="h-4 w-4" aria-hidden="true" />
                </button>

                {isOpen && (
                  <div
                    id={tooltipId}
                    role="tooltip"
                    className="absolute right-0 top-9 z-30 w-72 rounded-md border border-[#334155] bg-[#1A1E2F] p-3 text-left shadow-lg sm:w-80"
                  >
                    <p className="text-xs font-semibold text-[#F8FAFC]">{card.formulaTitle}</p>
                    <p className="mt-1 font-mono text-[11px] leading-relaxed tabular-nums text-[#CBD5E1]">
                      {card.formulaBody}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span
                className={`font-mono text-3xl font-semibold leading-none tabular-nums ${card.valueClass}`}
              >
                {card.value}
              </span>
              <span
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium ${BADGE_STYLES[card.badge.tone]}`}
              >
                <BadgeGlyph tone={card.badge.tone} />
                {card.badge.text}
              </span>
            </div>

            <p className="mt-3 font-mono text-xs tabular-nums text-[#94A3B8]">{card.footer}</p>
          </article>
        )
      })}
    </section>
  )
}
