const { chromium } = require('playwright-core');
const fs = require('fs');

const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';

(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  const widths = [1440, 768, 390];
  const out = { shots: [], sections: {}, nav: {}, palette: [], type: [], misc: {} };

  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1, colorScheme: 'light' });
    const page = await ctx.newPage();
    await page.goto('https://getartcraft.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2500);
    await page.evaluate(async () => { await document.fonts.ready; });
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1200);

    if (w === 1440) {
      out.sections = await page.evaluate(() => {
        const rows = [];
        document.querySelectorAll('nav#site-nav, main > section, footer').forEach(el => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          rows.push({ tag: el.tagName, id: el.id, cls: (el.className || '').toString().slice(0, 140),
            top: Math.round(r.top + window.scrollY), h: Math.round(r.height),
            bg: cs.backgroundColor, color: cs.color, pad: cs.padding, padTop: cs.paddingTop, padBottom: cs.paddingBottom });
        });
        return rows;
      });

      out.type = await page.evaluate(() => {
        const seen = new Set(); const rows = [];
        document.querySelectorAll('h1,h2,h3,h4,p,a,button,span,li').forEach(el => {
          const t = (el.innerText || '').trim();
          if (!t || t.length > 80) return;
          if (el.querySelector('img,svg') && t.length > 40) return;
          const cs = getComputedStyle(el);
          const size = parseFloat(cs.fontSize);
          if (size < 10) return;
          const key = [cs.fontFamily, Math.round(size * 10) / 10, cs.fontWeight, cs.letterSpacing, cs.lineHeight, cs.textTransform, el.tagName].join('|');
          if (seen.has(key)) return;
          const r = el.getBoundingClientRect();
          if (r.width === 0) return;
          seen.add(key);
          rows.push({ tag: el.tagName, text: t.slice(0, 40), family: cs.fontFamily.split(',')[0], size, weight: cs.fontWeight, ls: cs.letterSpacing, lh: cs.lineHeight, tt: cs.textTransform, color: cs.color });
        });
        return rows.sort((a, b) => b.size - a.size).slice(0, 45);
      });

      out.nav = await page.evaluate(() => {
        const nav = document.querySelector('nav#site-nav');
        if (!nav) return {};
        const cs = getComputedStyle(nav);
        const link = nav.querySelector('a');
        const lcs = link ? getComputedStyle(link) : null;
        const button = nav.querySelector('a[href*="launch"], a[class*="bg-invert"], button');
        return {
          height: Math.round(nav.getBoundingClientRect().height),
          bg: cs.backgroundColor, blur: cs.backdropFilter, border: cs.borderBottom, pad: cs.padding,
          linkSize: lcs && lcs.fontSize, linkFamily: lcs && lcs.fontFamily, linkLS: lcs && lcs.letterSpacing,
          linkTT: lcs && lcs.textTransform, linkColor: lcs && lcs.color, linkWeight: lcs && lcs.fontWeight,
          buttonHTML: button ? button.outerHTML.slice(0, 900) : null
        };
      });

      out.palette = await page.evaluate(() => {
        const counts = new Map();
        document.querySelectorAll('*').forEach(el => {
          const cs = getComputedStyle(el);
          [['color', cs.color], ['bg', cs.backgroundColor], ['border', cs.borderTopColor]].forEach(([k, v]) => {
            if (!v || v === 'rgba(0, 0, 0, 0)') return;
            const key = k + ':' + v;
            counts.set(key, (counts.get(key) || 0) + 1);
          });
        });
        return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 35);
      });

      out.misc = await page.evaluate(() => {
        const cs = getComputedStyle(document.body);
        const main = document.querySelector('main');
        const container = document.querySelector('main section > div');
        const ccs = container ? getComputedStyle(container) : null;
        return {
          bodyBg: cs.backgroundColor, bodyColor: cs.color, bodyFont: cs.fontFamily, bodySize: cs.fontSize, bodyLh: cs.lineHeight,
          mainPad: main ? getComputedStyle(main).padding : null,
          containerMaxWidth: ccs && ccs.maxWidth, containerPad: ccs && ccs.padding, containerWidth: container ? Math.round(container.getBoundingClientRect().width) : null,
          docHeight: document.body.scrollHeight, docWidth: document.body.scrollWidth,
          heroHTML: document.querySelector('section#hero') ? document.querySelector('section#hero').outerHTML.slice(0, 5000) : null
        };
      });
    }

    const height = await page.evaluate(() => document.body.scrollHeight);
    const steps = Math.min(Math.ceil(height / 900), 14);
    for (let i = 0; i < steps; i++) {
      await page.evaluate(y => window.scrollTo(0, y), i * 900);
      await page.waitForTimeout(450);
      const f = `shots/w${w}-${String(i).padStart(2, '0')}.png`;
      await page.screenshot({ path: f, timeout: 60000, animations: 'disabled' });
      out.shots.push(f);
    }
    await ctx.close();
  }
  fs.writeFileSync('computed.json', JSON.stringify(out, null, 2));
  await browser.close();
  console.log('done');
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
