import { RecoveryLink, RecoveryScreen } from '@/components/recovery/recovery-screen'

export default function NotFound() {
  return <RecoveryScreen
    code="404"
    title="Halaman tidak ditemukan."
    description="Alamat yang kamu buka tidak tersedia atau sudah berubah. Kembali ke beranda atau lanjutkan ke dashboard."
    actions={<>
      <RecoveryLink href="/">Kembali ke beranda</RecoveryLink>
      <RecoveryLink href="/dashboard" primary>Buka dashboard</RecoveryLink>
    </>}
  />
}
