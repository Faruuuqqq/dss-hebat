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
    const rows=[];
    document.querySelectorAll('body *').forEach(el=>{
      const t=(el.textContent||'').replace(/\s+/g,' ').trim();
      if(!(t==='Crafting Apps'||t==='Lineup'||t==='Crafting AppsSeventeen apps · Open source · Pure Rust')) return;
      const c=getComputedStyle(el); const r=el.getBoundingClientRect();
      rows.push({tag:el.tagName,cls:(el.className||'').toString().slice(0,160),txt:t.slice(0,30),size:c.fontSize,transform:c.transform,scale:c.scale,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),op:c.opacity,vis:c.visibility,fam:c.fontFamily.split(',')[0],tt:c.textTransform,ls:c.letterSpacing,weight:c.fontWeight,color:c.color});
    });
    // also svg text
    document.querySelectorAll('svg text').forEach(el=>{const r=el.getBoundingClientRect(); rows.push({tag:'svgtext',txt:(el.textContent||'').slice(0,20),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)});});
    return rows;
  });
  console.log(JSON.stringify(out,null,1));
  await browser.close();
})();
