'use client'

import '@fontsource-variable/rethink-sans'
import '@fontsource/space-mono/400.css'
import { RecoveryButton, RecoveryLink, RecoveryScreen } from '@/components/recovery/recovery-screen'

// The root layout may have failed, so this boundary supplies its own document.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="id">
    <body style={{ margin: 0 }}>
      <RecoveryScreen
        code="500"
        title="Terjadi kesalahan pada sistem."
        description="Aplikasi tidak dapat dimuat. Coba lagi atau buka beranda. Halaman ini tidak menghapus data workspace yang sudah tersimpan."
        actions={<>
          <RecoveryLink href="/">Kembali ke beranda</RecoveryLink>
          <RecoveryButton onClick={reset}>Coba lagi</RecoveryButton>
        </>}
      />
    </body>
  </html>
}
