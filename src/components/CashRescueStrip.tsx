'use client'

import { ArrowRight, CheckCircle2, ShieldAlert, TrendingUp } from 'lucide-react'
import type { CashRescueAction, CashRescueActionType, MinimumCashTrough } from '@/lib/cashflow-engine'
import { formatCurrency } from '@/lib/format'

interface CashRescueStripProps {
  readonly actions: readonly CashRescueAction[]
  readonly minimumCashTrough: MinimumCashTrough
  readonly onCollectInvoice?: (invoiceId: string) => void
}

const ACTION_TYPE_LABELS: Readonly<Record<CashRescueActionType, string>> = {
  collect_overdue: 'Collect Overdue AR',
  early_pay_discount: '2% Early-Pay Discount',
  defer_supplier_bill: 'Supplier Terms',
}

function extractOverdueInvoiceId(actionId: string): string | null {
  const prefix = 'rescue-overdue-'
  return actionId.startsWith(prefix) ? actionId.slice(prefix.length) : null
}

export function CashRescueStrip({
  actions,
  minimumCashTrough,
  onCollectInvoice,
}: CashRescueStripProps) {
  return (
    <section aria-label="Recommended Cash Rescue Playbook" className="space-y-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-[#F8FAFC]">
          <TrendingUp className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
          Recommended Cash Rescue Playbook
        </h2>
        <p className="text-xs text-[#94A3B8]">
          {minimumCashTrough.hasShortfall
            ? `Ranked by exact liquidity unlocked ahead of Week ${minimumCashTrough.week}`
            : 'Cash shortfall cleared — remaining actions accelerate working capital'}
        </p>
      </div>

      {!minimumCashTrough.hasShortfall && (
        <div className="flex items-center gap-2.5 rounded-lg border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] px-4 py-2.5 text-sm text-[#86EFAC]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Cash Shortfall Eliminated</strong> — All 13 projected weeks stay above $0 (minimum balance{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatCurrency(minimumCashTrough.amount)}
            </span>{' '}
            in Week {minimumCashTrough.week}).
          </span>
        </div>
      )}

      {actions.length === 0 ? (
        <div className="rounded-lg border border-[#334155] bg-[#0E1223] px-4 py-4 text-sm text-[#CBD5E1]">
          No additional rescue actions required for the current 13-week forecast window.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {actions.map((action, index) => {
            const invoiceId =
              action.type === 'collect_overdue' ? extractOverdueInvoiceId(action.id) : null

            return (
              <article
                key={action.id}
                className="flex flex-col justify-between rounded-lg border border-[#334155] bg-[#0E1223] p-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-[#1A1E2F] font-mono text-[11px] font-semibold tabular-nums text-[#F8FAFC]">
                        #{index + 1}
                      </span>
                      <span className="inline-flex items-center whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-2 py-0.5 text-[11px] font-medium text-[#CBD5E1]">
                        {ACTION_TYPE_LABELS[action.type]}
                      </span>
                    </div>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#22C55E]">
                      {formatCurrency(action.dollarRecovery, true)}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold leading-snug text-[#F8FAFC]">
                    {action.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#94A3B8]">{action.description}</p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E293B] pt-2.5">
                  {action.eliminatesShortfall ? (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#86EFAC]">
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      Eliminates shortfall → {formatCurrency(action.projectedTroughAfter, true)}
                    </span>
                  ) : minimumCashTrough.hasShortfall ? (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(245,158,11,0.35)] bg-[rgba(245,158,11,0.12)] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#FCD34D]">
                      <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
                      Reduces shortfall → {formatCurrency(action.projectedTroughAfter)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#CBD5E1]">
                      Low point → {formatCurrency(action.projectedTroughAfter)}
                    </span>
                  )}

                  {invoiceId && onCollectInvoice && (
                    <button
                      type="button"
                      onClick={() => onCollectInvoice(invoiceId)}
                      className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium text-[#38BDF8] transition-colors duration-150 hover:bg-[rgba(56,189,248,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                    >
                      Mark {invoiceId} Paid
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
