'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, RotateCcw } from 'lucide-react'
import type { Bill, BillCategory, Client, Invoice } from '@/lib/cashflow-engine'
import { formatCurrency, formatPercent, formatShortDate } from '@/lib/format'

interface LedgerTableProps {
  readonly asOfDate: string
  readonly clients: readonly Client[]
  readonly invoices: readonly Invoice[]
  readonly bills: readonly Bill[]
  readonly onToggleInvoicePaid: (invoiceId: string) => void
  readonly onToggleBillPaid: (billId: string) => void
}

type LedgerTab = 'invoices' | 'bills'
type StatusFilter = 'all' | 'overdue' | 'open' | 'paid'
type LedgerStatus = 'overdue' | 'open' | 'paid'

const STATUS_RANK: Readonly<Record<LedgerStatus, number>> = {
  overdue: 0,
  open: 1,
  paid: 2,
}

const BILL_CATEGORY_LABELS: Readonly<Record<BillCategory, string>> = {
  payroll: 'PAYROLL',
  opex: 'OPEX',
  cogs: 'COGS',
}

function resolveStatus(dueDate: string, paidDate: string | null, asOfDate: string): LedgerStatus {
  if (paidDate !== null) return 'paid'
  if (dueDate < asOfDate) return 'overdue'
  return 'open'
}

function StatusBadge({ status }: { readonly status: LedgerStatus }) {
  if (status === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(239,68,68,0.40)] bg-[rgba(239,68,68,0.14)] px-2 py-0.5 text-[11px] font-medium text-[#FCA5A5]">
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
        Overdue
      </span>
    )
  }
  if (status === 'paid') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] px-2 py-0.5 text-[11px] font-medium text-[#86EFAC]">
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        Paid
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(245,158,11,0.35)] bg-[rgba(245,158,11,0.12)] px-2 py-0.5 text-[11px] font-medium text-[#FCD34D]">
      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
      Open
    </span>
  )
}

export function LedgerTable({
  asOfDate,
  clients,
  invoices,
  bills,
  onToggleInvoicePaid,
  onToggleBillPaid,
}: LedgerTableProps) {
  const [activeTab, setActiveTab] = useState<LedgerTab>('invoices')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const clientNames = useMemo(
    () =>
      clients.reduce<Readonly<Record<string, string>>>(
        (acc, client) => ({ ...acc, [client.id]: client.name }),
        {},
      ),
    [clients],
  )

  const openInvoiceCount = useMemo(
    () => invoices.filter((inv) => inv.paidDate === null).length,
    [invoices],
  )
  const unpaidBillCount = useMemo(
    () => bills.filter((bill) => bill.paidDate === null).length,
    [bills],
  )

  const sortedInvoices = useMemo(() => {
    return invoices
      .map((invoice) => ({
        invoice,
        status: resolveStatus(invoice.dueDate, invoice.paidDate, asOfDate),
      }))
      .filter((row) => statusFilter === 'all' || row.status === statusFilter)
      .sort(
        (a, b) =>
          STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
          (a.status === 'paid'
            ? b.invoice.dueDate.localeCompare(a.invoice.dueDate)
            : a.invoice.dueDate.localeCompare(b.invoice.dueDate)) ||
          a.invoice.id.localeCompare(b.invoice.id),
      )
  }, [invoices, asOfDate, statusFilter])

  const sortedBills = useMemo(() => {
    return bills
      .map((bill) => ({
        bill,
        status: resolveStatus(bill.dueDate, bill.paidDate, asOfDate),
      }))
      .filter((row) => statusFilter === 'all' || row.status === statusFilter)
      .sort(
        (a, b) =>
          STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
          (a.status === 'paid'
            ? b.bill.dueDate.localeCompare(a.bill.dueDate)
            : a.bill.dueDate.localeCompare(b.bill.dueDate)) ||
          a.bill.id.localeCompare(b.bill.id),
      )
  }, [bills, asOfDate, statusFilter])

  const filterChips: readonly { readonly id: StatusFilter; readonly label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'overdue', label: 'Overdue' },
    { id: 'open', label: 'Open' },
    { id: 'paid', label: 'Paid' },
  ]

  return (
    <section
      aria-label="Invoices and Bills ledger"
      className="rounded-lg border border-[#334155] bg-[#0E1223] p-4"
    >
      {/* Toolbar */}
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Ledger sections"
          className="inline-flex w-fit rounded-md border border-[#334155] bg-[#1A1E2F] p-0.5"
        >
          <button
            type="button"
            role="tab"
            id="tab-invoices"
            aria-selected={activeTab === 'invoices'}
            aria-controls="panel-invoices"
            onClick={() => setActiveTab('invoices')}
            className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded px-3 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
              activeTab === 'invoices'
                ? 'bg-[#0E1223] text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:text-[#CBD5E1]'
            }`}
          >
            Invoices (AR){' '}
            <span className="ml-1 font-mono tabular-nums text-[#38BDF8]">
              {openInvoiceCount} open
            </span>
          </button>
          <button
            type="button"
            role="tab"
            id="tab-bills"
            aria-selected={activeTab === 'bills'}
            aria-controls="panel-bills"
            onClick={() => setActiveTab('bills')}
            className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded px-3 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
              activeTab === 'bills'
                ? 'bg-[#0E1223] text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:text-[#CBD5E1]'
            }`}
          >
            Bills &amp; Payroll (AP){' '}
            <span className="ml-1 font-mono tabular-nums text-[#CBD5E1]">
              {unpaidBillCount} unpaid
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
          {filterChips.map((chip) => {
            const isActive = statusFilter === chip.id
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setStatusFilter(chip.id)}
                className={`min-h-[32px] cursor-pointer whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                  isActive
                    ? 'border-[#38BDF8] bg-[rgba(56,189,248,0.12)] text-[#F8FAFC]'
                    : 'border-[#334155] bg-[#1A1E2F] text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#CBD5E1]'
                }`}
              >
                {chip.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Invoices Tab Panel */}
      {activeTab === 'invoices' ? (
        <div
          id="panel-invoices"
          role="tabpanel"
          aria-labelledby="tab-invoices"
          className="overflow-x-auto rounded-md border border-[#1E293B]"
        >
          <table className="w-full min-w-[820px] border-collapse text-left text-[13px]">
            <thead className="bg-[#1A1E2F] text-xs uppercase tracking-wider text-[#94A3B8]">
              <tr>
                <th className="sticky left-0 bg-[#1A1E2F] px-3 py-2.5 font-semibold">Invoice</th>
                <th className="px-3 py-2.5 font-semibold">Client</th>
                <th className="px-3 py-2.5 font-semibold">Issued</th>
                <th className="px-3 py-2.5 font-semibold">Due Date</th>
                <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
                <th className="px-3 py-2.5 text-right font-semibold">Direct COGS</th>
                <th className="px-3 py-2.5 text-right font-semibold">Margin %</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {sortedInvoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-6 text-center text-xs text-[#94A3B8]">
                    No invoices match this status filter.
                  </td>
                </tr>
              ) : (
                sortedInvoices.map(({ invoice, status }) => {
                  const marginPct =
                    invoice.amount > 0
                      ? ((invoice.amount - invoice.directCogs) / invoice.amount) * 100
                      : 0

                  return (
                    <tr
                      key={invoice.id}
                      className="h-[44px] transition-colors duration-150 hover:bg-[#1E293B]/60"
                    >
                      <td className="sticky left-0 bg-[#0E1223] px-3 py-2 font-mono font-semibold text-[#F8FAFC]">
                        {invoice.id}
                      </td>
                      <td className="px-3 py-2 text-[#CBD5E1]">
                        {clientNames[invoice.clientId] ?? invoice.clientId}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-mono tabular-nums text-[#94A3B8]">
                        {formatShortDate(invoice.issueDate)}
                      </td>
                      <td
                        className={`whitespace-nowrap px-3 py-2 font-mono tabular-nums ${
                          status === 'overdue' ? 'font-semibold text-[#FCA5A5]' : 'text-[#CBD5E1]'
                        }`}
                      >
                        {formatShortDate(invoice.dueDate)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-medium tabular-nums text-[#F8FAFC]">
                        {formatCurrency(invoice.amount)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-[#94A3B8]">
                        {formatCurrency(invoice.directCogs)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-[#CBD5E1]">
                        {formatPercent(marginPct)}
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-3 py-2 text-right">
                        {invoice.paidDate === null ? (
                          <button
                            type="button"
                            onClick={() => onToggleInvoicePaid(invoice.id)}
                            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] px-2.5 py-1 text-xs font-medium text-[#86EFAC] transition-colors duration-150 hover:bg-[rgba(34,197,94,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                          >
                            Mark Paid
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onToggleInvoicePaid(invoice.id)}
                            aria-label={`Undo paid status for ${invoice.id}`}
                            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-transparent px-2.5 py-1 text-xs font-medium text-[#94A3B8] transition-colors duration-150 hover:border-[#334155] hover:bg-[#1A1E2F] hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            Paid • Undo
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        /* Bills Tab Panel */
        <div
          id="panel-bills"
          role="tabpanel"
          aria-labelledby="tab-bills"
          className="overflow-x-auto rounded-md border border-[#1E293B]"
        >
          <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
            <thead className="bg-[#1A1E2F] text-xs uppercase tracking-wider text-[#94A3B8]">
              <tr>
                <th className="sticky left-0 bg-[#1A1E2F] px-3 py-2.5 font-semibold">Bill</th>
                <th className="px-3 py-2.5 font-semibold">Vendor &amp; Description</th>
                <th className="px-3 py-2.5 font-semibold">Category</th>
                <th className="px-3 py-2.5 font-semibold">Due Date</th>
                <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {sortedBills.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-xs text-[#94A3B8]">
                    No bills match this status filter.
                  </td>
                </tr>
              ) : (
                sortedBills.map(({ bill, status }) => (
                  <tr
                    key={bill.id}
                    className="h-[44px] transition-colors duration-150 hover:bg-[#1E293B]/60"
                  >
                    <td className="sticky left-0 bg-[#0E1223] px-3 py-2 font-mono font-semibold text-[#F8FAFC]">
                      {bill.id}
                    </td>
                    <td className="px-3 py-2">
                      <p className="font-medium text-[#F8FAFC]">{bill.vendor}</p>
                      <p className="text-xs text-[#94A3B8]">{bill.description}</p>
                    </td>
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#CBD5E1]">
                        {BILL_CATEGORY_LABELS[bill.category]}
                      </span>
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-2 font-mono tabular-nums ${
                        status === 'overdue' ? 'font-semibold text-[#FCA5A5]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {formatShortDate(bill.dueDate)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-medium tabular-nums text-[#F8FAFC]">
                      {formatCurrency(bill.amount)}
                    </td>
                    <td className="px-3 py-2">
                      <StatusBadge status={status} />
                    </td>
                    <td className="px-3 py-2 text-right">
                      {bill.paidDate === null ? (
                        <button
                          type="button"
                          onClick={() => onToggleBillPaid(bill.id)}
                          className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-[#334155] bg-[#1A1E2F] px-2.5 py-1 text-xs font-medium text-[#CBD5E1] transition-colors duration-150 hover:bg-[#1E293B] hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                        >
                          Mark Paid
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onToggleBillPaid(bill.id)}
                          aria-label={`Undo paid status for ${bill.id}`}
                          className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-transparent px-2.5 py-1 text-xs font-medium text-[#94A3B8] transition-colors duration-150 hover:border-[#334155] hover:bg-[#1A1E2F] hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          Paid • Undo
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
