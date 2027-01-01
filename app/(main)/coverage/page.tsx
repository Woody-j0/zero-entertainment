import { listCoverage } from '../../lib/coverageStore'
import CoverageClient from '../../components/CoverageClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Coverage & Booked Events — Zero Entertainment',
  description:
    'Explore Zero Entertainment indoor and outdoor event coverage, promotions, interviews, and officially booked upcoming appearances.',
}

export default async function CoveragePage() {
  const items = await listCoverage(true)
  return <CoverageClient items={items} />
}
