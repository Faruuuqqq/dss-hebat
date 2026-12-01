/**
 * Audit aksesibilitas otomatis dengan axe-core pada 7 layar SiPrioCCTV.
 *
 * Menjalankan aturan WCAG 2.1 A/AA + best-practice pada halaman di desktop dan
 * ponsel, untuk mode terang dan gelap.
 *
 * Jalankan (server harus berjalan lebih dulu):
 *   BASE_URL=http://127.0.0.1:3111 node scripts/ui-a11y.mjs
 *   BASE_URL=http://127.0.0.1:3111 THEME=dark node scripts/ui-a11y.mjs
 *   BASE_URL=http://127.0.0.1:3111 THEME=light node scripts/ui-a11y.mjs
 *
 * THEME tidak diisi berarti audit dijalankan untuk light dan dark.
 */
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3111";
const THEME_ENV = process.env.THEME ?? "";
const THEMES = THEME_ENV ? [THEME_ENV] : ["light", "dark"];

if (THEMES.some((t) => t !== "light" && t !== "dark")) {
  console.error(`SKIP: THEME tidak dikenal: ${THEME_ENV}. Gunakan light atau dark.`);
  process.exit(2);
}

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  if (!fs.existsSync(cache)) return null;
  for (const d of fs.readdirSync(cache).filter((x) => x.startsWith("chromium-")).sort().reverse()) {
    const p = path.join(cache, d, "chrome-linux64", "chrome");
    if (fs.existsSync(p)) return p;
  }
  return null;
}

const exe = findChrome();
if (!exe) {
  console.error("SKIP: Chromium tidak ditemukan.");
  process.exit(0);
}

const AXE = path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js");
if (!fs.existsSync(AXE)) {
  console.error("SKIP: axe-core tidak terpasang.");
  process.exit(0);
}

const BLOCKING = new Set(["serious", "critical"]);
const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox", "--disable-gpu"] });

let blocking = 0;
let advisory = 0;
let themeMismatch = 0;
let incompleteTotal = 0;
const results = [];

/** Cek kontrol tema (aria-label/aria-pressed) dan struktur landmark/heading. */
async function structureChecks(page) {
  return await page.evaluate(() => {
    const toggle = document.querySelector(".theme-toggle");
    const toggleInfo = toggle
      ? {
          ariaLabel: toggle.getAttribute("aria-label"),
          ariaPressed: toggle.getAttribute("aria-pressed"),
          text: (toggle.textContent ?? "").trim(),
        }
      : null;
    const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")]
      .filter((h) => h.getClientRects().length > 0)
      .map((h) => ({
        tag: h.tagName,
        text: (h.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 70),
      }));
    const mainCount = [...document.querySelectorAll("main, [role='main']")].filter(
      (el) => el.getClientRects().length > 0,
    ).length;
    return { toggleInfo, headings, mainCount };
  });
}

/**
 * Heuristik indikator fokus keyboard: Tab melalui elemen fokusable dan bandingkan
 * computed style sebelum/sesudah fokus. Tidak menggantikan uji manual.
 */
async function keyboardFocusCheck(page, limit = 10) {
  const total = await page.evaluate(() => {
    const sel = "a[href],button,input,select,textarea,[tabindex]:not([tabindex='-1'])";
    const els = [...document.querySelectorAll(sel)].filter(
      (el) => el.offsetParent !== null && !el.disabled && el.getAttribute("aria-hidden") !== "true",
    );
    window.__a11yFocusBase = els.map((el) => {
      const cs = getComputedStyle(el);
      return {
        outlineStyle: cs.outlineStyle,
        outlineWidth: cs.outlineWidth,
        boxShadow: cs.boxShadow,
        backgroundColor: cs.backgroundColor,
        borderColor: cs.borderColor,
        borderWidth: cs.borderWidth,
      };
    });
    els.forEach((el, i) => el.setAttribute("data-a11y-focus-probe", String(i)));
    return els.length;
  });

  const flagged = [];
  const steps = Math.min(total, limit);
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const raw = el.getAttribute("data-a11y-focus-probe");
      const index = raw === null ? -1 : Number(raw);
      const base = index >= 0 ? window.__a11yFocusBase[index] : null;
      const cs = getComputedStyle(el);
      const now = {
        outlineStyle: cs.outlineStyle,
        outlineWidth: cs.outlineWidth,
        boxShadow: cs.boxShadow,
        backgroundColor: cs.backgroundColor,
        borderColor: cs.borderColor,
        borderWidth: cs.borderWidth,
      };
      const changed =
        !base ||
        Object.keys(now).some((key) => now[key] !== base[key]);
      return {
        index,
        tag: el.tagName.toLowerCase(),
        selector:
          el.tagName.toLowerCase() +
          (el.id ? `#${el.id}` : "") +
          (el.className && typeof el.className === "string"
            ? `.${el.className.trim().split(/\s+/).slice(0, 3).join(".")}`
            : ""),
        focusVisible: el.matches(":focus-visible"),
        now,
        changed,
      };
    });
    if (!info) continue;
    const invisible =
      !info.changed &&
      (info.now.outlineStyle === "none" || info.now.outlineWidth === "0px") &&
      info.now.boxShadow === "none";
    if (invisible) flagged.push(info);
  }
  return { total, steps, flagged };
}

function printViolationDetail(v) {
  console.log(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} elemen)`);
  for (const node of v.nodes) {
    const target = Array.isArray(node.target) ? node.target.join(" ") : String(node.target);
    console.log(`      selector: ${target}`);
    const summary = (node.failureSummary ?? "").replace(/\s*\n\s*/g, " ").trim();
    if (summary) console.log(`      detail: ${summary.slice(0, 400)}`);
  }
}

function printIncompleteDetail(v) {
  console.log(`  [perlu tinjauan] ${v.id}: ${v.help} (${v.nodes.length} elemen)`);
  for (const node of v.nodes) {
    const target = Array.isArray(node.target) ? node.target.join(" ") : String(node.target);
    const reason = node.any?.[0]?.message ?? node.all?.[0]?.message ?? "";
    console.log(`      selector: ${target}`);
    if (reason) console.log(`      alasan: ${String(reason).slice(0, 300)}`);
  }
}

async function audit(label, route, width, theme) {
  const context = await browser.newContext({ viewport: { width, height: 1000 } });
  await context.addInitScript((value) => {
    try {
      localStorage.setItem("siprio-theme", value);
    } catch {
      /* ignore */
    }
  }, theme);
  const page = await context.newPage();
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });

  const appliedTheme = await page.evaluate(() => document.documentElement.dataset.theme);
  const themeOk = appliedTheme === theme;
  if (!themeOk) themeMismatch++;

  await page.addScriptTag({ path: AXE });
  const result = await page.evaluate(async () => {
    // @ts-expect-error axe disuntikkan saat runtime
    return await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] },
    });
  });

  const structure = await structureChecks(page);
  const focus = width >= 1000 ? await keyboardFocusCheck(page) : null;

  const violations = result.violations ?? [];
  const incomplete = result.incomplete ?? [];
  const nodeCount = violations.reduce((sum, v) => sum + v.nodes.length, 0);
  const incompleteNodes = incomplete.reduce((sum, v) => sum + v.nodes.length, 0);
  const incompleteTargets = incomplete.flatMap((v) =>
    v.nodes.map((n) => (Array.isArray(n.target) ? n.target.join(" ") : String(n.target))),
  );
  const serious = violations.filter((v) => BLOCKING.has(v.impact));
  incompleteTotal += incompleteNodes;

  console.log(
    `\n=== ${label} (${width}px, ${theme}) — ${violations.length} jenis / ${nodeCount} elemen pelanggaran, ${incompleteNodes} perlu tinjauan ===`,
  );
  console.log(`  tema aktif: ${appliedTheme ?? "(tidak diset)"} ${themeOk ? "OK" : `TIDAK SESUAI (harusnya ${theme})`}`);

  for (const v of violations) {
    const isBlocking = BLOCKING.has(v.impact);
    if (isBlocking) blocking++;
    else advisory++;
    printViolationDetail(v);
  }
  if (violations.length === 0) console.log("  tidak ada pelanggaran");

  // Elemen yang tidak dapat diputuskan axe (mis. kontras 1:1, latar gradien)
  // tetap dilaporkan untuk tinjauan manual.
  for (const v of incomplete) printIncompleteDetail(v);

  // Kontrol tema: aria-label wajib ada, aria-pressed wajib ada untuk tombol toggle.
  const toggle = structure.toggleInfo;
  if (!toggle) {
    console.log("  [catatan] tombol .theme-toggle tidak ditemukan di halaman");
  } else {
    const problems = [];
    if (!toggle.ariaLabel || toggle.ariaLabel.trim() === "") problems.push("aria-label kosong");
    if (toggle.ariaPressed === null) problems.push("aria-pressed tidak ada");
    if (problems.length > 0) {
      console.log(`  [catatan tema] .theme-toggle: ${problems.join(", ")}`);
    }
  }

  // Landmark/heading.
  const headingProblems = [];
  if (structure.mainCount !== 1) headingProblems.push(`jumlah main/role=main = ${structure.mainCount}`);
  const h1s = structure.headings.filter((h) => h.tag === "H1");
  if (h1s.length !== 1) headingProblems.push(`jumlah h1 = ${h1s.length}`);
  if (headingProblems.length > 0) {
    console.log(`  [catatan struktur] ${headingProblems.join(", ")}`);
    console.log(
      `      heading: ${structure.headings.map((h) => `${h.tag} "${h.text}"`).join(" | ").slice(0, 500)}`,
    );
  }

  if (focus) {
    if (focus.flagged.length > 0) {
      console.log(
        `  [catatan fokus] ${focus.flagged.length}/${focus.steps} elemen yang dicek tanpa indikator fokus terdeteksi (dari ${focus.total} fokusable):`,
      );
      for (const f of focus.flagged) console.log(`      ${f.selector}`);
    } else {
      console.log(
        `  [catatan fokus] ${focus.steps} elemen pertama dari ${focus.total} fokusable dicek; semua menunjukkan indikator fokus`,
      );
    }
  }

  results.push({
    label,
    route,
    width,
    theme,
    themeOk,
    types: violations.length,
    nodes: nodeCount,
    seriousTypes: serious.length,
    seriousNodes: serious.reduce((sum, v) => sum + v.nodes.length, 0),
    advisoryTypes: violations.length - serious.length,
    incompleteNodes,
    incompleteTargets,
  });

  await context.close();
}

const screens = [
  ["Beranda", "/"],
  ["Dashboard", "/dashboard"],
  ["Data Kriteria", "/kriteria"],
  ["Pembobotan AHP", "/ahp"],
  ["Hasil TOPSIS & Anggaran", "/hasil"],
  ["Bandingkan Skenario", "/perbandingan"],
  ["Uji Sensitivitas", "/sensitivitas"],
];

console.log(`Audit aksesibilitas ${BASE} — tema: ${THEMES.join(", ")}`);

for (const theme of THEMES) {
  for (const [label, route] of screens) {
    await audit(`${label} Desktop`, route, 1440, theme);
    await audit(`${label} Mobile`, route, 390, theme);
  }
}

await browser.close();

console.log("\n=== Ringkasan per rute/tema/lebar ===");
console.log("tema  | lebar | rute                          | jenis | elemen | serius/kritis       | tinjau");
for (const r of results) {
  console.log(
    `${r.theme.padEnd(5)} | ${String(r.width).padEnd(5)} | ${r.label.padEnd(29)} | ${String(r.types).padStart(5)} | ${String(r.nodes).padStart(6)} | ${`${r.seriousTypes} jenis / ${r.seriousNodes} elemen`.padEnd(19)} | ${r.incompleteNodes}`,
  );
}

const seriousRoutes = results.filter((r) => r.seriousTypes > 0);
if (seriousRoutes.length > 0) {
  console.log("\nRute dengan pelanggaran serius/kritis:");
  for (const r of seriousRoutes) {
    console.log(`  - ${r.label} @${r.width}px ${r.theme}: ${r.seriousTypes} jenis / ${r.seriousNodes} elemen`);
  }
}

const incompleteRoutes = results.filter((r) => r.incompleteNodes > 0);
if (incompleteRoutes.length > 0) {
  console.log("\nElemen yang perlu tinjauan manual (axe incomplete, bukan pelanggaran pasti):");
  for (const r of incompleteRoutes) {
    console.log(
      `  - ${r.label} @${r.width}px ${r.theme}: ${r.incompleteNodes} elemen -> ${r.incompleteTargets.join(" | ")}`,
    );
  }
}

console.log(
  `\nRingkasan: ${blocking} jenis pelanggaran serius/kritis, ${advisory} jenis pelanggaran ringan, ${incompleteTotal} elemen perlu tinjauan manual, ${themeMismatch} ketidaksesuaian tema.`,
);
if (blocking > 0) {
  console.log("GAGAL: perbaiki pelanggaran serius/kritis.");
  process.exit(1);
}
if (themeMismatch > 0) {
  console.log("GAGAL: tema tidak sesuai THEME yang diminta.");
  process.exit(1);
}
console.log("LULUS: tidak ada pelanggaran serius/kritis.");
