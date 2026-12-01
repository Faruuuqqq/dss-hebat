const { chromium } = require('playwright-core');
const fs=require('fs');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('https://getartcraft.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.scrollTo(0, 1100));
  await page.waitForTimeout(1200);
  const data = await page.evaluate(() => {
    const cs = el => getComputedStyle(el);
    const info = el => {
      const c = cs(el), r = el.getBoundingClientRect();
      return { text: (el.textContent||'').trim().slice(0,60), tag: el.tagName, cls: (el.className||'').toString().slice(0,140),
        x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
        position: c.position, top: c.top, right: c.right,
        font: c.fontFamily.split(',')[0], size: c.fontSize, weight: c.fontWeight, stretch: c.fontStretch,
        ls: c.letterSpacing, lh: c.lineHeight, tt: c.textTransform, color: c.color, opacity: c.opacity, z: c.zIndex };
    };
    const targets = ['Crafting Apps','Lineup','Principles','Artcraft Studio','Get Started','The Studio'];
    const matches = [];
    document.querySelectorAll('main *').forEach(el => {
      if (el.children.length > 2) return;
      const t = (el.textContent||'').trim();
      if (targets.some(x => t === x || t === x.toUpperCase())) matches.push(info(el));
    });
    // hero paragraph
    const heroP = [...document.querySelectorAll('#hero p')].map(info);
    const heroCTAs = [...document.querySelectorAll('#hero a')].map(info).filter(a => /launcher|crafting|studio/i.test(a.text));
    const secondaryBtns = [...document.querySelectorAll('a')].filter(a => /Browse on GitHub|Join the Discord|Explore the Studio|Use on Web/i.test(a.textContent||'')).slice(0,6).map(info);
    const stickyEls = [...document.querySelectorAll('main *')].filter(el => cs(el).position === 'sticky').slice(0,12).map(info);
    return { matches, heroP, heroCTAs, secondaryBtns, stickyEls };
  });
  fs.writeFileSync('measure2.json', JSON.stringify(data,null,2));
  await browser.close(); console.log('ok');
})().catch(e=>{console.error(e.message);process.exit(1);});
