const { chromium } = require('playwright-core');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('https://getartcraft.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(1500);
  const rows = await page.evaluate(() => {
    const out=[];
    document.querySelectorAll('main *, nav#site-nav *').forEach(el=>{
      const c=getComputedStyle(el); const size=parseFloat(c.fontSize);
      if(size<28) return;
      const t=(el.textContent||'').replace(/\s+/g,' ').trim();
      if(!t) return;
      const r=el.getBoundingClientRect();
      if(r.width<10||r.height<10) return;
      out.push({t:t.slice(0,45),tag:el.tagName,cls:(el.className||'').toString().slice(0,120),size,weight:c.fontWeight,stretch:c.fontStretch,ls:c.letterSpacing,lh:c.lineHeight,tt:c.textTransform,color:c.color,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),pos:c.position,op:c.opacity, kids:el.children.length});
    });
    return out;
  });
  console.log(JSON.stringify(rows,null,1));
  await browser.close();
})();
