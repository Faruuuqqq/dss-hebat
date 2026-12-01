const { chromium } = require('playwright-core');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('https://getartcraft.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.scrollTo(0, 1100));
  await page.waitForTimeout(1500);
  const out = await page.evaluate(() => {
    const res = [];
    [[1200,90],[1200,140],[1300,360],[1300,730]].forEach(([x,y]) => {
      let el = document.elementFromPoint(x,y);
      const chain = [];
      for (let i=0;i<6 && el;i++){ const c=getComputedStyle(el); const r=el.getBoundingClientRect();
        chain.push({tag:el.tagName, cls:(el.className||'').toString().slice(0,140), txt:(el.textContent||'').replace(/\s+/g,' ').trim().slice(0,40), size:c.fontSize, weight:c.fontWeight, stretch:c.fontStretch, ls:c.letterSpacing, tt:c.textTransform, fam:c.fontFamily.split(',')[0], color:c.color, x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)});
        el = el.parentElement; }
      res.push({point:[x,y], chain});
    });
    return res;
  });
  console.log(JSON.stringify(out,null,1));
  await browser.close();
})();
