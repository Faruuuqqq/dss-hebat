'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDown, ArrowUpRight, Cctv } from 'lucide-react';
import { useWorkspace } from './store';
import { modules } from '@/lib/workspace-demo';
const groups = [{ name: 'Overview', href: '/dashboard' }, { name: 'Data', items: ['/lokasi', '/kriteria'] }, { name: 'Analisis', items: ['/skenario', '/ahp', '/matriks', '/topsis', '/sensitivitas', '/metodologi'] }, { name: 'Spasial', href: '/peta' }, { name: 'Perencanaan', href: '/anggaran' }, { name: 'Laporan', href: '/laporan' }];
export function WorkspaceShell({ children }: {
  children: React.ReactNode;
}) {
  const { active, storage, ready } = useWorkspace(), path = usePathname(), [mobile, setMobile] = useState(false), [drop, setDrop] = useState('');
  useEffect(() => {
    setMobile(false);
    setDrop('');
  }, [path]);
  return <div className="ws ws-horizontal" data-surface="paper">
    <a className="skip-link" href="#workspace-main">Lewati ke konten</a>
    <header className="hnav">
      <div className="hnav-inner">
        <Link href="/" className="brand">
          <Cctv size={26} strokeWidth={1.7} aria-hidden="true" />SiPrioCCTV<span className="brand-period">.</span>
        </Link>
        <button
          className="hnav-menu"
          onClick={() => setMobile(!mobile)}
          aria-expanded={mobile}
          aria-controls="hnav-links"
        >
          {mobile ? 'Tutup' : 'Menu'}
        </button>
        <nav
          id="hnav-links"
          aria-label="Navigasi utama"
          className={mobile ? 'hnav-links open' : 'hnav-links'}
          onKeyDown={e => {
            if (e.key === 'Escape') {
              setDrop('');
              setMobile(false);
            }
          }}
        >
          {groups.map(g => g.href ? <Link key={g.name} href={g.href} aria-current={path === g.href ? 'page' : undefined}>
            {g.name}
          </Link> : <div className="hnav-group" key={g.name}>
            <button
              aria-expanded={drop === g.name}
              className={g.items?.includes(path) ? 'active' : ''}
              onClick={() => setDrop(drop === g.name ? '' : g.name)}
            >
              {g.name}
              <ChevronDown size={14} />
            </button>
            {drop === g.name && <div className="hnav-dropdown">
              {g.items?.map(h => <Link key={h} href={h} aria-current={path === h ? 'page' : undefined}>
                {h === '/metodologi' ? 'Metodologi DSS' : modules.find(m => m.href === h)?.label}
              </Link>)}
            </div>}
          </div>)}
        </nav>
        <Link href="/" className="hnav-home" aria-label="Landing page">
          <ArrowUpRight size={20} />
        </Link>
      </div>
    </header>
    <div className="ws-body">
      <div className="ws-top">
        <div className="ws-breadcrumb">
          <span>Jatinangor</span>
          <span>/</span>
          <Link href="/skenario">
            {active.name}
          </Link>
        </div>
        {ready && storage !== 'Tersimpan di browser' && <span className="ws-storage" role="alert">
          {storage}
        </span>}
      </div>
      <main id="workspace-main" className="ws-main">
        {ready ? children : <p>Memuat workspace…</p>}
      </main>
      <footer className="ws-bottom">
        <span>SiPrioCCTV · Jatinangor</span>
        <span>Validasi data dan metode sebelum penggunaan lapangan.</span>
      </footer>
    </div>
  </div>;
}
