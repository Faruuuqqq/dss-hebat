const { chromium } = require('playwright-core');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  for (const w of [390,768,1024,1440]) {
    const ctx = await browser.newContext({ viewport:{width:w,height:900}, colorScheme:'light' });
    const page = await ctx.newPage();
    await page.goto('https://getartcraft.com/', { waitUntil:'domcontentloaded' });
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      const g = s => document.querySelector(s);
      const cs = e => e ? getComputedStyle(e) : null;
      const nav = g('nav#site-nav');
      const h1 = g('#hero h1');
      const word = g('#hero [role="img"][aria-label="ARTCRAFT"]');
      const lede = g('#hero p.relative');
      const h2 = g('#apps h2');
      const eyebrow = g('[data-draw-eyebrow]');
      const container = g('#apps > div');
      const icon = g('#apps img');
      const rail = g('[role="scrollbar"]');
      const overlay = [...document.querySelectorAll('div')].find(d => (d.textContent||'').replace(/\s+/g,'').startsWith('ARTCRAFTCRAFTINGAPPS'));
      const vis = e => e ? getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0 : false;
      return {
        w: innerWidth,
        navH: nav ? Math.round(nav.getBoundingClientRect().height) : null,
        h1Size: h1 ? cs(h1).fontSize : null,
        h1LH: h1 ? cs(h1).lineHeight : null,
        wordW: word ? Math.round(word.getBoundingClientRect().width) : null,
        wordSize: word ? cs(word).fontSize : null,
        ledeSize: lede ? cs(lede).fontSize : null,
        ledeW: lede ? Math.round(lede.getBoundingClientRect().width) : null,
        h2Size: h2 ? cs(h2).fontSize : null,
        eyebrowH: eyebrow ? Math.round(eyebrow.getBoundingClientRect().height) : null,
        containerW: container ? Math.round(container.getBoundingClientRect().width) : null,
        containerPad: container ? cs(container.firstElementChild).padding : null,
        icon: icon ? Math.round(icon.getBoundingClientRect().width) : null,
        rail: vis(rail), overlay: vis(overlay)
      };
    });
    console.log(JSON.stringify(r));
    await ctx.close();
  }
  await browser.close();
})();
