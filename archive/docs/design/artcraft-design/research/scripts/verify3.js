const { chromium } = require('playwright-core');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  for (const w of [390,768,1024]) {
    const ctx = await browser.newContext({ viewport:{width:w,height:900}, colorScheme:'light' });
    const page = await ctx.newPage();
    await page.goto('https://getartcraft.com/', { waitUntil:'domcontentloaded' });
    await page.waitForTimeout(2500);
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      let ov=null;
      document.querySelectorAll('div').forEach(d=>{ const t=(d.textContent||'').replace(/\s+/g,''); if(!ov && t.startsWith('CRAFTINGAPPS')) ov=d; });
      if(!ov) return {w:innerWidth,overlay:false};
      const spans=[...ov.querySelectorAll('span')].slice(0,12).map(s=>{const c=getComputedStyle(s),b=s.getBoundingClientRect();return {t:s.textContent,size:c.fontSize,op:c.opacity,vis:c.visibility,x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width)};});
      return {w:innerWidth,overlay:true,ovW:Math.round(ov.getBoundingClientRect().width),spans};
    });
    console.log(JSON.stringify(r));
    await ctx.close();
  }
  await browser.close();
})();
