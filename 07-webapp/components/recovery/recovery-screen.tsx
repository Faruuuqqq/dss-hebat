import type { ReactNode } from 'react'
import styles from './recovery.module.css'

type RecoveryScreenProps = {
  code: '404' | '500' | 'OFFLINE'
  title: string
  description: string
  actions: ReactNode
  children?: ReactNode
}

export function RecoveryLink({ href, children, primary = false }: {
  href: string
  children: ReactNode
  primary?: boolean
}) {
  // Full document navigation is intentional: recovery must not rely on a broken client router.
  return <a className={`${styles.action} ${primary ? styles.primary : styles.secondary}`} href={href}>
    {children}
  </a>
}

export function RecoveryButton({ onClick, children, primary = true }: {
  onClick: () => void
  children: ReactNode
  primary?: boolean
}) {
  return <button
    type="button"
    onClick={onClick}
    className={`${styles.action} ${primary ? styles.primary : styles.secondary}`}
  >
    {children}
  </button>
}

export function RecoveryScreen({ code, title, description, actions, children }: RecoveryScreenProps) {
  return <main className={styles.screen} aria-labelledby="recovery-title">
    <header className={styles.header}>
      <a className={styles.brand} href="/" aria-label="SiPrioCCTV — beranda">SiPrioCCTV.</a>
      <span className={styles.kicker}>Sistem pendukung keputusan spasial</span>
    </header>
    <div className={styles.center}>
      <section className={styles.card}>
        <p className={`${styles.code} ${code === 'OFFLINE' ? styles.offlineCode : ''}`}>
          {code}
        </p>
        <h1 id="recovery-title" className={styles.title}>
          {title}
        </h1>
        <p className={styles.description}>
          {description}
        </p>
        {children}
        <div className={styles.actions}>
          {actions}
        </div>
      </section>
    </div>
    <footer className={styles.footer}>SIPRIO CCTV · Jatinangor · Prototipe penelitian</footer>
  </main>
}
