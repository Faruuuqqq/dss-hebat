import type { Metadata, Viewport } from "next";
import { Archivo, Geist_Mono, Inter } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { DSSProvider } from "../lib/store";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { WorkflowChrome } from "../components/workflow/WorkflowChrome";

/**
 * Dijalankan sebelum paint agar tema tersimpan langsung diterapkan.
 * Tanpa ini, mode gelap akan berkedip terang saat hidrasi.
 */
const themeScript = `(function(){try{var p=localStorage.getItem("siprio-theme")||"system";var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.dataset.theme=d?"dark":"light";r.dataset.themePref=p;r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f9fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1119" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${archivo.variable} ${inter.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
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
          <SiteFooter />
        </DSSProvider>
      </body>
    </html>
  );
}
