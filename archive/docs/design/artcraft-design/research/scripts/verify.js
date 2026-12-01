const { chromium } = require('playwright-core');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  for (const w of [1024,1180,1280,1440]) {
    const ctx = await browser.newContext({ viewport:{width:w,height:900}, colorScheme:'light' });
    const page = await ctx.newPage();
    await page.goto('https://getartcraft.com/', { waitUntil:'domcontentloaded' });
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      let ov=null;
      document.querySelectorAll('div').forEach(d=>{ const t=(d.textContent||'').replace(/\s+/g,''); if(!ov && t.startsWith('ARTCRAFTCRAFTINGAPPS')) ov=d; });
      const rail=document.querySelector('[role="scrollbar"]');
      const vis = e => !!e && getComputedStyle(e).display!=='none' && e.getBoundingClientRect().width>0;
      const icons=[...document.querySelectorAll('nav[aria-label="Crafting Apps"] a')].slice(0,20).map(a=>Math.round(a.getBoundingClientRect().y));
      const firstRow = icons.filter(y=>y===icons[0]||Math.abs(y-icons[0])<5).length;
      const fimg=document.querySelector('footer img');
      const cardIdx=[...document.querySelectorAll('#lineup span')].find(s=>/^01$/.test(s.textContent.trim()));
      const ci=cardIdx?getComputedStyle(cardIdx):null;
      return {w:innerWidth, overlay:vis(ov), rail:vis(rail), iconCols:firstRow, footerLogo:fimg?Math.round(fimg.getBoundingClientRect().height):null,
        idxPadding: ci?ci.padding:null, idxFont: ci?ci.fontSize:null};
    });
    console.log(JSON.stringify(r));
    await ctx.close();
  }
  await browser.close();
})();
