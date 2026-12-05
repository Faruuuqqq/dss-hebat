'use client'

import { RecoveryButton, RecoveryLink, RecoveryScreen } from '@/components/recovery/recovery-screen'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RecoveryScreen
    code="500"
    title="Terjadi kesalahan pada sistem."
    description="Coba jalankan kembali halaman ini. Data workspace yang tersimpan di browser tidak dihapus oleh halaman pemulihan ini."
    actions={<>
      <RecoveryLink href="/dashboard">Buka dashboard</RecoveryLink>
      <RecoveryButton onClick={reset}>Coba lagi</RecoveryButton>
    </>}
  />
}
