const { chromium } = require('playwright-core');
const fs = require('fs');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';

(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('https://getartcraft.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.evaluate(async () => { await document.fonts.ready; });

  const res = await page.evaluate(() => {
    const box = el => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y) }; };
    const st = (el, props) => { const cs = getComputedStyle(el); const o = {}; props.forEach(p => o[p] = cs[p]); return o; };
    const out = {};

    // hero
    const hero = document.querySelector('#hero');
    const wordmark = hero.querySelector('[role="img"][aria-label="ARTCRAFT"]');
    out.wordmark = wordmark ? { ...box(wordmark), ...st(wordmark, ['fontFamily', 'fontWeight', 'fontStretch', 'fontSize', 'letterSpacing', 'lineHeight', 'color']) } : null;
    const h1 = hero.querySelector('h1');
    out.h1 = h1 ? { ...box(h1), text: h1.innerText, ...st(h1, ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight', 'color', 'fontStretch']) } : null;
    const sub = hero.querySelector('p');
    out.heroSub = sub ? { text: sub.innerText.slice(0, 120), ...box(sub), ...st(sub, ['fontSize', 'lineHeight', 'color', 'maxWidth']) } : null;

    // section header (first inside #apps)
    const apps = document.querySelector('#apps');
    out.appsHeaderHTML = apps.innerHTML.slice(0, 3200);
    const appSecH2 = apps.querySelector('h2');
    out.h2 = appSecH2 ? { text: appSecH2.innerText, ...box(appSecH2), ...st(appSecH2, ['fontSize', 'fontWeight', 'letterSpacing', 'lineHeight']) } : null;

    // buttons in hero
    const btns = [...hero.querySelectorAll('a,button')].filter(el => /DOWNLOAD LAUNCHER|EXPLORE CRAFTING/i.test(el.innerText));
    out.buttons = btns.map(el => ({ text: el.innerText.trim().slice(0, 40), ...box(el), ...st(el, ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'textTransform', 'backgroundColor', 'color', 'border', 'borderRadius', 'padding', 'height']) }));

    // chips in a lineup card
    const card = document.querySelector('#lineup article, #lineup li, #lineup .group');
    const chip = document.querySelector('#lineup span');
    const chips = [...document.querySelectorAll('#lineup span')].filter(e => /EARLY ALPHA|INSTALLERS READY|MACOS/.test(e.innerText || ''));
    out.chip = chips[0] ? { text: chips[0].innerText, ...box(chips[0]), ...st(chips[0], ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'textTransform', 'backgroundColor', 'color', 'border', 'borderRadius', 'padding']) } : null;

    // lineup grid container
    const grid = document.querySelector('#lineup .grid');
    out.lineupGrid = grid ? { ...box(grid), ...st(grid, ['gridTemplateColumns', 'gap', 'borderTop', 'borderLeft']) } : null;

    // app card
    const appCard = [...document.querySelectorAll('#lineup a')].find(a => /Explore PhotoCraft/i.test(a.innerText || ''));
    out.card = appCard ? { ...box(appCard), ...st(appCard, ['padding', 'borderTop', 'borderLeft', 'backgroundColor']) } : null;

    // icon cell
    const icon = document.querySelector('#apps img[src*="photocraft/icon"]');
    out.icon = icon ? { ...box(icon), ...st(icon, ['borderRadius', 'boxShadow']) } : null;

    // right rail
    const railCandidates = [...document.querySelectorAll('div,nav,aside')].filter(el => {
      const cs = getComputedStyle(el);
      return cs.position === 'fixed' && el.getBoundingClientRect().width < 420 && el.getBoundingClientRect().height > 200;
    });
    out.rails = railCandidates.map(el => ({ cls: (el.className || '').toString().slice(0, 200), ...box(el), ...st(el, ['position', 'right', 'top', 'width', 'fontFamily']), html: el.outerHTML.slice(0, 2500) }));

    // section paddings/headers
    out.sectionHeaders = [...document.querySelectorAll('main > section')].map(s => {
      const first = s.firstElementChild;
      const c = first ? first.firstElementChild : null;
      return { id: s.id, ...box(s), inner: first ? { ...box(first), cls: (first.className || '').toString().slice(0, 160) } : null };
    });

    // container widths
    const containers = [...document.querySelectorAll('main [class*="max-w-"]')].map(el => ({ cls: (el.className || '').toString().match(/max-w-\[[^\]]+\]|max-w-\w+/g), w: Math.round(el.getBoundingClientRect().width) })).slice(0, 20);
    out.containers = containers;

    // css var values
    const root = getComputedStyle(document.documentElement);
    out.vars = {};
    ['--bg','--bg-raised','--bg-sunken','--ink','--ink-strong','--muted','--faint','--line','--line-strong','--accent','--accent-ink','--invert-bg','--invert-fg','--danger','--font-sans','--font-mono','--font-display','--font-serif'].forEach(v => out.vars[v] = root.getPropertyValue(v));

    // body bg in dark? skip
    return out;
  });

  fs.writeFileSync('measure.json', JSON.stringify(res, null, 2));
  await browser.close();
  console.log('ok');
})().catch(e => { console.error(e.message); process.exit(1); });
