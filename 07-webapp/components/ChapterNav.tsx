"use client";

import { useEffect, useState } from "react";

const CHAPTERS = [
  { id: "peta-peringkat", no: "01", label: "Peta" },
  { id: "alasan-prioritas", no: "02", label: "Alasan" },
  { id: "keputusan-utama", no: "03", label: "Keputusan" },
  { id: "rencana-pemasangan", no: "04", label: "Rencana" },
];

const TICKS = Array.from({ length: 21 }, (_, index) => index * 5);

/**
 * Indeks bab di margin kiri dan penggaris progres di margin kanan.
 * Keduanya hanya tampil pada layar >= 1400 px agar tidak menimpa frame
 * 1280 px. Penggaris bersifat dekoratif (aria-hidden) dan tidak menangkap
 * pointer; indeks bab tetap tautan biasa yang dapat difokuskan.
 */
export function ChapterNav() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(CHAPTERS[0].id);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);

      let current = CHAPTERS[0].id;
      for (const chapter of CHAPTERS) {
        const element = document.getElementById(chapter.id);
        if (element && element.getBoundingClientRect().top <= 180) current = chapter.id;
      }
      setActive(current);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const percent = Math.round(progress * 100);

  return (
    <>
      <nav aria-label="Navigasi bab" className="chapter-index">
        {CHAPTERS.map((chapter) => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            aria-current={active === chapter.id ? "true" : undefined}
          >
            <span className="chapter-no">{chapter.no}</span>
            {chapter.label}
          </a>
        ))}
      </nav>

      <div aria-hidden="true" className="page-ruler">
        {TICKS.map((tick) => (
          <span
            key={tick}
            className={`tick ${tick % 20 === 0 ? "is-major" : ""}`}
            style={{ top: `${tick}%` }}
          />
        ))}
        {TICKS.filter((tick) => tick % 10 === 0).map((tick) => (
          <span key={`label-${tick}`} className="ruler-label" style={{ top: `${tick}%` }}>
            {String(tick).padStart(3, "0")}
          </span>
        ))}
        <span
          className="ruler-marker"
          style={{ top: `${percent}%` }}
          data-percent={`${String(percent).padStart(3, "0")} %`}
        />
      </div>
    </>
  );
}
