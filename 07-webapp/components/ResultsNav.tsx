"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const resultsLinks = [
  { href: "/hasil", label: "Prioritas & anggaran" },
  { href: "/perbandingan", label: "Bandingkan skenario" },
  { href: "/sensitivitas", label: "Uji sensitivitas" },
];

export function isResultsPath(pathname: string) {
  return resultsLinks.some(({ href }) => href === pathname);
}

export function ResultsNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Bagian hasil" className="results-nav border-b border-line">
      {resultsLinks.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
