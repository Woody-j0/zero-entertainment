import AdminAuthGate from './AdminAuthGate'

export const metadata = {
  title: 'Admin Control Center — Zero Entertainment',
  description: 'Manage content, music, artists, rankings, and website settings.',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminAuthGate>{children}</AdminAuthGate>
}
