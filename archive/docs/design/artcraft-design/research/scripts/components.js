const { chromium } = require('playwright-core');
const fs = require('fs');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';

(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('https://getartcraft.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);

  const data = await page.evaluate(() => {
    const pick = (sel) => { const el = document.querySelector(sel); return el ? el.outerHTML : null; };
    const rail = document.querySelector('[role="scrollbar"]');
    // first lineup cell: find element containing 'Explore PhotoCraft'
    const explore = [...document.querySelectorAll('a')].find(a => /Explore\s+PhotoCraft/i.test(a.textContent || ''));
    let cell = explore;
    for (let i = 0; i < 6 && cell && cell.parentElement; i++) cell = cell.parentElement;
    const principles = [...document.querySelectorAll('#principles h3')].find(h => /Open source/i.test(h.textContent));
    let pcell = principles;
    for (let i = 0; i < 5 && pcell && pcell.parentElement; i++) pcell = pcell.parentElement;

    const heroWordmark = document.querySelector('[aria-label="ARTCRAFT"][role="img"]');
    const heroButtons = [...document.querySelectorAll('#hero a, #hero button')].slice(0, 8).map(el => el.outerHTML.slice(0, 1200));

    // computed specifics
    const csOf = (el, props) => { if (!el) return null; const cs = getComputedStyle(el); const o = {}; props.forEach(p => o[p] = cs[p]); return o; };
    const chips = [...document.querySelectorAll('#lineup span')].filter(e => /EARLY ALPHA|INSTALLERS READY|MACOS/i.test(e.textContent || ''));
    return {
      railHTML: rail ? rail.outerHTML : null,
      lineupCellHTML: cell ? cell.outerHTML : null,
      principlesCellHTML: pcell ? pcell.outerHTML : null,
      heroWordmarkHTML: heroWordmark ? heroWordmark.outerHTML : null,
      heroButtons,
      navHTML: pick('nav#site-nav'),
      footerHTML: pick('footer'),
      chipStyles: chips.slice(0, 4).map(el => ({ text: el.textContent.trim(), cls: el.className, ...csOf(el, ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'textTransform', 'backgroundColor', 'color', 'border', 'borderRadius', 'padding', 'lineHeight']) })),
      railLabels: rail ? [...rail.querySelectorAll('span,a,div')].filter(e => e.children.length === 0 && (e.textContent || '').trim()).slice(0, 40).map(e => ({ t: e.textContent.trim().slice(0, 30), cls: e.className.slice(0, 90), ...csOf(e, ['fontSize', 'letterSpacing', 'color', 'opacity']) })) : [],
      sectionEyebrows: [...document.querySelectorAll('[data-draw-eyebrow]')].map(e => e.innerText.replace(/\n+/g, ' | ')),
      stickyEyebrowStyle: csOf(document.querySelector('[data-draw-eyebrow]'), ['position', 'top', 'backgroundColor', 'backdropFilter', 'borderTop', 'borderBottom', 'padding'])
    };
  });
  fs.writeFileSync('components.json', JSON.stringify(data, null, 2));
  await browser.close();
  console.log('ok');
})().catch(e => { console.error(e.message); process.exit(1); });
