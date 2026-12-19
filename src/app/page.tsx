import { CashflowDashboard } from '@/components/CashflowDashboard'
import { SEED_DATA } from '@/lib/seed-data'

export default function HomePage() {
  return <CashflowDashboard initialData={SEED_DATA} />
}
