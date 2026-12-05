import type { Metadata } from 'next'
import '@fontsource-variable/rethink-sans'
import '@fontsource/space-mono/400.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import 'katex/dist/katex.min.css'
import './globals.css'
import { OfflineNotice } from '@/components/recovery/connectivity'
export const metadata: Metadata = { title: 'SiPrioCCTV — Spatial Decision Intelligence', description: 'Sistem pendukung keputusan penempatan CCTV di kawasan permukiman mahasiswa Jatinangor.' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id">
    <body>
      {children}
      <OfflineNotice />
    </body>
  </html>
}
