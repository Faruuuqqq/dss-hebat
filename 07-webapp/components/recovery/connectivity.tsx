'use client'

import { useSyncExternalStore } from 'react'
import { getOnlineSnapshot, getServerOnlineSnapshot, subscribeConnectivity } from '@/lib/connectivity'
import styles from './recovery.module.css'

export function useOnlineStatus() {
  return useSyncExternalStore(subscribeConnectivity, getOnlineSnapshot, getServerOnlineSnapshot)
}

export function OfflineNotice() {
  const online = useOnlineStatus()
  // Keep the live region mounted so assistive technology can announce the change.
  // No redirect: already-loaded local calculations and data entry may still work.
  return <div
    role="status"
    aria-live="polite"
    aria-atomic="true"
    className={online ? undefined : styles.offlineNotice}
  >
    {online ? null : <>
      <strong>Koneksi tidak tersedia.</strong> Peta, foto dan pencarian alamat mungkin tidak berfungsi. Analisis lokal yang sudah terbuka dapat tetap digunakan.</>}
  </div>
}

export function ConnectionStatus() {
  const online = useOnlineStatus()
  return <p
    role="status"
    aria-live="polite"
    className={`${styles.connection} ${online ? styles.connected : ''}`}
  >
    {online ? 'Browser mendeteksi koneksi. Coba buka kembali dashboard; akses layanan eksternal belum tentu pulih.' : 'Browser masih mendeteksi kondisi offline. Sambungkan jaringan sebelum membuka halaman yang belum dimuat.'}
  </p>
}
