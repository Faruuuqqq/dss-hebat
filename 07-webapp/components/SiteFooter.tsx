"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(footer.querySelectorAll("[data-footer-reveal]"),
        { y: 18 },
        {
          y: 0, duration: 0.65, stagger: 0.08, ease: "power2.out",
          scrollTrigger: { trigger: footer, start: "top 92%", once: true },
        });
    }, footer);
    return () => motion.revert();
  }, []);

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="footer-inner">
        <div className="footer-main">
          <div className="footer-intro" data-footer-reveal>
            <Link href="/" className="footer-brand">SiPrioCCTV<span>.</span></Link>
            <p>Merencanakan penempatan CCTV di Jatinangor dengan keputusan yang lebih terarah.</p>
            <Link href="/dashboard" className="footer-action">Buka dashboard <span aria-hidden="true">↗</span></Link>
          </div>
          <nav className="footer-links" aria-label="Jelajahi SiPrioCCTV" data-footer-reveal>
            <h2>Jelajahi</h2>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/kriteria">Data lokasi</Link>
            <Link href="/ahp">Bobot kriteria</Link>
            <Link href="/hasil">Hasil &amp; rencana</Link>
          </nav>
          <div className="footer-credit" data-footer-reveal>
            <h2>Tentang proyek</h2>
            <p>Kelompok 5<br />Decision Support System<br />Universitas Padjadjaran</p>
            <p>Jatinangor, Sumedang</p>
          </div>
        </div>
        <div className="footer-bottom" data-footer-reveal>
          <span>© 2026 SiPrioCCTV Jatinangor</span>
          <span>Peta © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></span>
        </div>
      </div>
    </footer>
  );
}
