import type { Metadata, Viewport } from "next";
import { Archivo, Geist_Mono, Inter } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { DSSProvider } from "../lib/store";
import { SiteHeader } from "../components/SiteHeader";
import { WorkflowChrome } from "../components/workflow/WorkflowChrome";

const archivo = Archivo({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-archivo",
  axes: ["wdth"],
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "SiPrioCCTV Jatinangor — DSS Prioritisasi Penempatan CCTV",
  description:
    "Sistem pendukung keputusan multi-stakeholder AHP-TOPSIS untuk prioritisasi penempatan CCTV di permukiman mahasiswa Jatinangor.",
};

export const viewport: Viewport = {
  themeColor: "#f2f1ee",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${archivo.variable} ${inter.variable} ${geistMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-ground text-ink antialiased">
        <a href="#konten" className="skip-link">
          Lewati ke konten
        </a>
        <DSSProvider>
          <SiteHeader />
          <main id="konten" tabIndex={-1} className="min-w-0 flex-1">
            <WorkflowChrome />
            {children}
          </main>
          <footer className="site-footer">
            <div className="frame">
              <div className="footer-grid">
                <div className="footer-cell">
                  <p className="display-face text-[15px] font-bold uppercase tracking-[0.08em] text-ink-strong">
                    SiPrioCCTV
                  </p>
                  <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-ink-soft">
                    Sistem pendukung keputusan AHP–TOPSIS untuk prioritisasi
                    penempatan CCTV di permukiman mahasiswa Jatinangor.
                  </p>
                </div>
                <div className="footer-cell">
                  <h2 className="hud-faint">Kredit</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                    Kelompok 5 · Decision Support System, Universitas Padjadjaran.
                  </p>
                  <p className="mt-2 text-[12px] leading-relaxed text-ink-soft">
                    Peta © OpenStreetMap contributors. Aplikasi demo akademik.
                  </p>
                </div>
              </div>
              <div className="footer-base">
                <span>© 2026 SiPrioCCTV Jatinangor</span>
              </div>
            </div>
          </footer>
        </DSSProvider>
      </body>
    </html>
  );
}
