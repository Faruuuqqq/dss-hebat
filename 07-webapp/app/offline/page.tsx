import type { Metadata } from 'next'
import { ConnectionStatus } from '@/components/recovery/connectivity'
import { RecoveryLink, RecoveryScreen } from '@/components/recovery/recovery-screen'

export const metadata: Metadata = { title: 'Koneksi tidak tersedia — SiPrioCCTV', robots: { index: false, follow: false } }

export default function OfflinePage() {
  return <RecoveryScreen
    code="OFFLINE"
    title="Koneksi tidak tersedia."
    description="Peta dan layanan foto atau alamat membutuhkan jaringan. Data workspace yang telah tersimpan tetap berada di browser; halaman yang belum dimuat mungkin belum bisa dibuka."
    actions={<>
      <RecoveryLink href="/">Kembali ke beranda</RecoveryLink>
      <RecoveryLink href="/dashboard" primary>Buka dashboard</RecoveryLink>
    </>}
  >
    <ConnectionStatus />
  </RecoveryScreen>
}
