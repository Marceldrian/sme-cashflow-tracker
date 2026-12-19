const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

export function formatCurrency(amount: number, showPlus = false): string {
  const rounded = Math.round(amount)
  if (rounded === 0) return '$0'
  const abs = Math.abs(rounded).toLocaleString('en-US')
  if (rounded < 0) return `-$${abs}`
  return showPlus ? `+$${abs}` : `$${abs}`
}

export function formatCompactCurrency(amount: number): string {
  if (amount === 0) return '$0'
  const sign = amount < 0 ? '-' : ''
  const abs = Math.abs(amount)
  if (abs >= 1_000_000) {
    const m = abs / 1_000_000
    return `${sign}$${Number.isInteger(m) ? m : m.toFixed(1)}M`
  }
  if (abs >= 1_000) {
    const k = abs / 1_000
    return `${sign}$${Number.isInteger(k) ? k : k.toFixed(1)}k`
  }
  return `${sign}$${Math.round(abs)}`
}

export function formatPercent(value: number, decimals = 1): string {
  const normalized = Math.abs(value) < 0.0001 ? 0 : value
  return `${normalized.toFixed(decimals)}%`
}

export function formatShortDate(isoDate: string): string {
  const [yearStr, monthStr, dayStr] = isoDate.split('-')
  const year = Number(yearStr)
  const month = Number(monthStr)
  const day = Number(dayStr)
  const monthLabel = MONTH_SHORT[month - 1]
  if (!year || !monthLabel || !day) return isoDate
  return `${monthLabel} ${day}, ${year}`
}

export function formatShortMonthDay(isoDate: string): string {
  const [, monthStr, dayStr] = isoDate.split('-')
  const month = Number(monthStr)
  const day = Number(dayStr)
  const monthLabel = MONTH_SHORT[month - 1]
  if (!monthLabel || !day) return isoDate
  return `${monthLabel} ${day}`
}
