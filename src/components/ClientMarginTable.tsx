'use client'

import { AlertTriangle, Clock } from 'lucide-react'
import type { ClientMarginMetric } from '@/lib/cashflow-engine'
import { formatCurrency, formatPercent } from '@/lib/format'

interface ClientMarginTableProps {
  readonly clients: readonly ClientMarginMetric[]
}

function getMarginBarColor(marginPct: number): string {
  if (marginPct < 25) return 'bg-[#F59E0B]'
  if (marginPct > 35) return 'bg-[#22C55E]'
  return 'bg-[#64748B]'
}

function getMarginTextColor(marginPct: number): string {
  if (marginPct < 25) return 'text-[#FCD34D]'
  if (marginPct > 35) return 'text-[#86EFAC]'
  return 'text-[#CBD5E1]'
}

export function ClientMarginTable({ clients }: ClientMarginTableProps) {
  return (
    <section
      aria-label="Client gross margin breakdown"
      className="rounded-lg border border-[#334155] bg-[#0E1223] p-4"
    >
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-[15px] font-semibold text-[#F8FAFC]">
          Client Profitability &amp; Working Capital Exposure
        </h2>
        <p className="text-xs text-[#94A3B8]">
          Sorted by 12-month booked revenue • Exposes low-margin, slow-paying accounts
        </p>
      </div>

      <div className="overflow-x-auto rounded-md border border-[#1E293B]">
        <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
          <thead className="bg-[#1A1E2F] text-xs uppercase tracking-wider text-[#94A3B8]">
            <tr>
              <th className="sticky left-0 bg-[#1A1E2F] px-3 py-2.5 font-semibold">Client</th>
              <th className="px-3 py-2.5 font-semibold">Terms</th>
              <th className="px-3 py-2.5 text-right font-semibold">12M Revenue</th>
              <th className="px-3 py-2.5 text-right font-semibold">Direct COGS</th>
              <th className="px-3 py-2.5 text-right font-semibold">Gross Margin %</th>
              <th className="px-3 py-2.5 text-right font-semibold">Open AR</th>
              <th className="px-3 py-2.5 text-right font-semibold">Overdue AR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B]">
            {clients.map((client) => {
              const barWidth = Math.max(0, Math.min(100, (client.grossMarginPct / 50) * 100))
              const isLowMargin = client.revenue > 0 && client.grossMarginPct < 25

              return (
                <tr
                  key={client.clientId}
                  className="h-[44px] transition-colors duration-150 hover:bg-[#1E293B]/60"
                >
                  <td className="sticky left-0 bg-[#0E1223] px-3 py-2 font-medium text-[#F8FAFC]">
                    <div className="flex items-center gap-2">
                      <span>{client.clientName}</span>
                      {isLowMargin && (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(245,158,11,0.35)] bg-[rgba(245,158,11,0.12)] px-1.5 py-0.5 text-[10px] font-medium text-[#FCD34D]">
                          <Clock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                          Low Margin
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <span className="inline-flex items-center whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#CBD5E1]">
                      Net-{client.paymentTermsDays}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-[#F8FAFC]">
                    {formatCurrency(client.revenue)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-[#94A3B8]">
                    {formatCurrency(client.directCogs)}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center justify-end gap-2.5">
                      <div
                        className="h-2 w-20 overflow-hidden rounded-full bg-[#1A1E2F]"
                        aria-hidden="true"
                      >
                        <div
                          className={`h-full rounded-full ${getMarginBarColor(client.grossMarginPct)}`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                      <span
                        className={`w-12 text-right font-mono font-semibold tabular-nums ${getMarginTextColor(client.grossMarginPct)}`}
                      >
                        {formatPercent(client.grossMarginPct)}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-[#CBD5E1]">
                    {formatCurrency(client.openAr)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">
                    {client.overdueAr > 0 ? (
                      <span className="inline-flex items-center justify-end gap-1 font-semibold text-[#FCA5A5]">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" aria-hidden="true" />
                        {formatCurrency(client.overdueAr)}
                      </span>
                    ) : (
                      <span className="text-[#94A3B8]">$0</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
