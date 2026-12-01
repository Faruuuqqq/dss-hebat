"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isResultsPath } from "./ResultsNav";
import { ThemeToggle } from "./ThemeToggle";

const destinations = [
  { href: "/dashboard", label: "Ringkasan" },
  { href: "/kriteria", label: "Data lokasi" },
  { href: "/ahp", label: "Bobot kriteria" },
  { href: "/hasil", label: "Hasil & rencana" },
];

function CameraMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="6.5" width="12.5" height="11" rx="1" />
      <path d="M15 10.2l6-2.7v9l-6-2.7" />
      <circle cx="8.75" cy="12" r="2.1" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const dialog = useRef<HTMLDialogElement>(null);
  const moveFocusAfterNavigation = useRef(false);
  const [open, setOpen] = useState(false);
  const activeLabel = destinations.find(({ href }) =>
    pathname === href || (href === "/hasil" && isResultsPath(pathname)))?.label;

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (desktop.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!moveFocusAfterNavigation.current) return;
    moveFocusAfterNavigation.current = false;
    document.getElementById("konten")?.focus({ preventScroll: true });
  }, [pathname]);

  function links(inDialog = false) {
    return destinations.map(({ href, label }) => (
      <Link key={href} href={href} className="site-nav-link"
        aria-current={pathname === href ? "page" : undefined}
        data-active={pathname === href || (href === "/hasil" && isResultsPath(pathname))}
        onNavigate={inDialog ? () => {
          dialog.current?.close();
          if (pathname === href) document.getElementById("konten")?.focus({ preventScroll: true });
          else moveFocusAfterNavigation.current = true;
        } : undefined}>
        {label}
      </Link>
    ));
  }

  return (
    <>
      <header className="site-header" data-landing={isLanding}>
        <div className="navigation-frame">
          <Link href="/" aria-label="SiPrioCCTV Jatinangor · Beranda" aria-current={isLanding ? "page" : undefined}
            className="navigation-brand">
            <CameraMark />
            <span className="display-face" translate="no">SiPrioCCTV</span>
          </Link>
          {isLanding ? (
            <div className="editorial-navigation">
              <nav aria-label="Bagian beranda" className="editorial-anchors">
                <Link href="/#latar-belakang">Konteks Jatinangor</Link>
                <Link href="/#metode-keputusan">Metode</Link>
              </nav>
              <ThemeToggle />
              <Link href="/dashboard" className="btn editorial-primary btn-sm">Buka dashboard</Link>
            </div>
          ) : (
            <>
              <nav aria-label="Navigasi utama" className="hidden items-stretch md:flex">{links()}</nav>
              <ThemeToggle />
              <button type="button" aria-label={open ? "Tutup menu navigasi" : `Buka menu navigasi · halaman ${activeLabel ?? "Beranda"}`} aria-expanded={open} aria-controls="mobile-menu"
                className="nav-toggle md:hidden" onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>
            </>
          )}
        </div>
      </header>
      {!isLanding && (
        <dialog id="mobile-menu" ref={dialog} className="drawer-panel site-drawer" aria-labelledby="mobile-menu-title"
          onClose={() => setOpen(false)}>
          <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-2">
            <h2 id="mobile-menu-title" className="display-face text-lg">Navigasi SiPrioCCTV</h2>
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => dialog.current?.close()}>Tutup menu</button>
          </div>
          <nav aria-label="Navigasi serta layar kerja" className="grid px-4">{links(true)}</nav>
        </dialog>
      )}
    </>
  );
}
