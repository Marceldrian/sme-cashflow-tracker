'use client'

import { useEffect, useState } from 'react'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AlertTriangle, CheckCircle2, Table2 } from 'lucide-react'
import type { MinimumCashTrough, WeeklyCashflowPoint } from '@/lib/cashflow-engine'
import {
  formatCompactCurrency,
  formatCurrency,
  formatShortMonthDay,
} from '@/lib/format'

interface CashflowChartProps {
  readonly weeklyForecast: readonly WeeklyCashflowPoint[]
  readonly minimumCashTrough: MinimumCashTrough
}

interface ChartDatum extends WeeklyCashflowPoint {
  readonly weekLabel: string
}

interface CustomTooltipPayloadItem {
  readonly payload?: ChartDatum
}

interface CustomTooltipProps {
  readonly active?: boolean
  readonly payload?: readonly CustomTooltipPayloadItem[]
}

interface CustomDotProps {
  readonly cx?: number
  readonly cy?: number
  readonly payload?: ChartDatum
}

function CashflowTooltip({ active, payload }: CustomTooltipProps) {
  const datum = payload?.[0]?.payload
  if (!active || !datum) return null

  return (
    <div className="w-56 rounded-md border border-[#334155] bg-[#1A1E2F] p-3 text-xs shadow-lg">
      <div className="flex items-baseline justify-between border-b border-[#334155] pb-1.5">
        <span className="font-mono font-semibold text-[#F8FAFC]">{datum.weekLabel}</span>
        <span className="font-mono text-[11px] text-[#94A3B8]">
          {formatShortMonthDay(datum.startDate)}–{formatShortMonthDay(datum.endDate)}
        </span>
      </div>
      <dl className="mt-2 space-y-1 font-mono tabular-nums">
        <div className="flex justify-between">
          <dt className="text-[#94A3B8]">Inflows</dt>
          <dd className="text-[#22C55E]">{formatCurrency(datum.inflows, true)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#94A3B8]">Outflows</dt>
          <dd className="text-[#CBD5E1]">{formatCurrency(-datum.outflows)}</dd>
        </div>
        <div className="flex justify-between border-t border-[#334155]/70 pt-1">
          <dt className="text-[#94A3B8]">Net Flow</dt>
          <dd
            className={
              datum.netCashflow >= 0 ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
            }
          >
            {formatCurrency(datum.netCashflow, true)}
          </dd>
        </div>
        <div className="flex justify-between pt-0.5 font-semibold">
          <dt className="text-[#F8FAFC]">Ending Cash</dt>
          <dd className={datum.isCashCrunch ? 'text-[#EF4444]' : 'text-[#38BDF8]'}>
            {formatCurrency(datum.endingCash)}
          </dd>
        </div>
      </dl>
      {datum.isCashCrunch && (
        <p className="mt-2 flex items-center gap-1 rounded border border-[rgba(239,68,68,0.40)] bg-[rgba(239,68,68,0.14)] px-2 py-1 text-[11px] font-medium text-[#FCA5A5]">
          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
          Below $0 cash floor
        </p>
      )}
    </div>
  )
}

function EndingCashDot({ cx, cy, payload }: CustomDotProps) {
  if (typeof cx !== 'number' || typeof cy !== 'number' || !payload) return null
  if (payload.isCashCrunch) {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={6}
        fill="#EF4444"
        stroke="#F8FAFC"
        strokeWidth={2}
      />
    )
  }
  return <circle cx={cx} cy={cy} r={3.5} fill="#38BDF8" stroke="#0E1223" strokeWidth={1.5} />
}

export function CashflowChart({
  weeklyForecast,
  minimumCashTrough,
}: CashflowChartProps) {
  const [mounted, setMounted] = useState(false)
  const [showTable, setShowTable] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    setMounted(true)
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches)
    }
    mq.addEventListener('change', handleChange)
    return () => mq.removeEventListener('change', handleChange)
  }, [])

  const chartData: ChartDatum[] = weeklyForecast.map((point) => ({
    ...point,
    weekLabel: `W${point.week}`,
  }))

  const troughLabel = `W${minimumCashTrough.week}`
  const endingWeek13 = weeklyForecast[weeklyForecast.length - 1]?.endingCash ?? 0

  return (
    <section
      aria-label="13-week rolling cashflow forecast"
      className="flex h-full flex-col rounded-lg border border-[#334155] bg-[#0E1223] p-4"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-[#F8FAFC]">
            13-Week Rolling Cashflow Forecast
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#22C55E]/75" aria-hidden="true" />
              Inflows
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#64748B]/70" aria-hidden="true" />
              Outflows
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3.5 rounded-full bg-[#38BDF8]" aria-hidden="true" />
              Ending Cash
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-[rgba(239,68,68,0.40)] bg-[rgba(239,68,68,0.18)]" aria-hidden="true" />
              Cash Crunch Zone
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {minimumCashTrough.hasShortfall ? (
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(239,68,68,0.40)] bg-[rgba(239,68,68,0.14)] px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-[#FCA5A5]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Week {minimumCashTrough.week} Shortfall: {formatCurrency(minimumCashTrough.amount)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-[#86EFAC]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              All 13 Weeks Positive
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            aria-expanded={showTable}
            className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-2.5 py-1 text-xs font-medium text-[#CBD5E1] transition-colors duration-150 hover:bg-[#1E293B] hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
            {showTable ? 'Hide table' : 'Weekly table'}
          </button>
        </div>
      </div>

      {/* Screen-reader accessible summary */}
      <p className="sr-only">
        13-week cashflow forecast. Minimum projected cash is{' '}
        {formatCurrency(minimumCashTrough.amount)} in Week {minimumCashTrough.week}.{' '}
        {minimumCashTrough.hasShortfall
          ? `Cash drops below zero for the first time in ${minimumCashTrough.weeksUntilShortfall ?? 0} weeks.`
          : 'Projected cash remains positive in all 13 weeks.'}{' '}
        Week 13 ending cash is {formatCurrency(endingWeek13)}.
      </p>

      {/* Fixed-height chart region to avoid CLS */}
      <div className="mt-4 h-[300px] w-full">
        {mounted ? (
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart
              data={chartData}
              margin={{ top: 20, right: 14, left: 4, bottom: 4 }}
            >
              <CartesianGrid
                stroke="#1E293B"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="weekLabel"
                tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'var(--font-fira-code), monospace' }}
                axisLine={{ stroke: '#334155' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatCompactCurrency}
                tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'var(--font-fira-code), monospace' }}
                axisLine={false}
                tickLine={false}
                width={58}
              />
              <Tooltip
                content={<CashflowTooltip />}
                cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
              />
              {minimumCashTrough.hasShortfall && (
                <ReferenceArea
                  x1={troughLabel}
                  x2={troughLabel}
                  fill="#EF4444"
                  fillOpacity={0.14}
                  stroke="#EF4444"
                  strokeOpacity={0.4}
                  strokeDasharray="3 3"
                  label={{
                    value: `Trough: ${formatCompactCurrency(minimumCashTrough.amount)}`,
                    position: 'insideTop',
                    fill: '#FCA5A5',
                    fontSize: 11,
                    fontFamily: 'var(--font-fira-code), monospace',
                  }}
                />
              )}
              <ReferenceLine
                y={0}
                stroke="#EF4444"
                strokeDasharray="4 4"
                strokeWidth={1.25}
                label={{
                  value: '$0 Floor',
                  position: 'insideBottomRight',
                  fill: '#FCA5A5',
                  fontSize: 10,
                  fontFamily: 'var(--font-fira-code), monospace',
                }}
              />
              <Bar
                dataKey="inflows"
                name="Inflows"
                fill="#22C55E"
                fillOpacity={0.75}
                radius={[3, 3, 0, 0]}
                maxBarSize={18}
                isAnimationActive={!prefersReducedMotion}
                animationDuration={200}
              />
              <Bar
                dataKey="outflows"
                name="Outflows"
                fill="#64748B"
                fillOpacity={0.65}
                radius={[3, 3, 0, 0]}
                maxBarSize={18}
                isAnimationActive={!prefersReducedMotion}
                animationDuration={200}
              />
              <Line
                type="monotone"
                dataKey="endingCash"
                name="Ending Cash"
                stroke="#38BDF8"
                strokeWidth={2.5}
                dot={<EndingCashDot />}
                activeDot={{ r: 6, fill: '#38BDF8', stroke: '#F8FAFC', strokeWidth: 2 }}
                isAnimationActive={!prefersReducedMotion}
                animationDuration={200}
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[300px] w-full items-center justify-center rounded-md border border-[#1E293B] bg-[#1A1E2F]/40 text-xs text-[#94A3B8]">
            Loading 13-week forecast…
          </div>
        )}
      </div>

      {showTable && (
        <div className="mt-4 overflow-x-auto rounded-md border border-[#334155]">
          <table className="w-full min-w-[520px] border-collapse text-left text-xs">
            <thead className="bg-[#1A1E2F] uppercase tracking-wider text-[#94A3B8]">
              <tr>
                <th className="px-3 py-2 font-semibold">Week</th>
                <th className="px-3 py-2 font-semibold">Window</th>
                <th className="px-3 py-2 text-right font-semibold">Inflows</th>
                <th className="px-3 py-2 text-right font-semibold">Outflows</th>
                <th className="px-3 py-2 text-right font-semibold">Net Flow</th>
                <th className="px-3 py-2 text-right font-semibold">Ending Cash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B] font-mono tabular-nums">
              {weeklyForecast.map((point) => (
                <tr
                  key={point.week}
                  className={
                    point.isCashCrunch
                      ? 'bg-[rgba(239,68,68,0.10)]'
                      : 'hover:bg-[#1E293B]/60'
                  }
                >
                  <td className="px-3 py-2 font-semibold text-[#F8FAFC]">W{point.week}</td>
                  <td className="px-3 py-2 text-[#94A3B8]">
                    {formatShortMonthDay(point.startDate)}–{formatShortMonthDay(point.endDate)}
                  </td>
                  <td className="px-3 py-2 text-right text-[#86EFAC]">
                    {formatCurrency(point.inflows)}
                  </td>
                  <td className="px-3 py-2 text-right text-[#CBD5E1]">
                    {formatCurrency(point.outflows)}
                  </td>
                  <td
                    className={`px-3 py-2 text-right ${
                      point.netCashflow >= 0 ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
                    }`}
                  >
                    {formatCurrency(point.netCashflow, true)}
                  </td>
                  <td
                    className={`px-3 py-2 text-right font-semibold ${
                      point.isCashCrunch ? 'text-[#EF4444]' : 'text-[#38BDF8]'
                    }`}
                  >
                    {formatCurrency(point.endingCash)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
