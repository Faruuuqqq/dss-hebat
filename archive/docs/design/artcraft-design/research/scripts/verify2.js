const { chromium } = require('playwright-core');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  for (const w of [1024,1180,1280,1440]) {
    const ctx = await browser.newContext({ viewport:{width:w,height:900}, colorScheme:'light' });
    const page = await ctx.newPage();
    await page.goto('https://getartcraft.com/', { waitUntil:'domcontentloaded' });
    await page.waitForTimeout(2500);
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      let ov=null;
      document.querySelectorAll('div').forEach(d=>{ const t=(d.textContent||'').replace(/\s+/g,''); if(!ov && t.startsWith('CRAFTINGAPPS')) ov=d; });
      const cs = ov?getComputedStyle(ov):null;
      return {w:innerWidth, overlay:!!ov, ovDisplay:cs?cs.display:null, ovW:ov?Math.round(ov.getBoundingClientRect().width):null, labels:ov?ov.querySelectorAll('a').length:0};
    });
    console.log(JSON.stringify(r));
    await ctx.close();
  }
  await browser.close();
})();
