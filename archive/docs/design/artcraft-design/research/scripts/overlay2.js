const { chromium } = require('playwright-core');
const fs=require('fs');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('https://getartcraft.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.scrollTo(0, 1100));
  await page.waitForTimeout(2000);
  const data = await page.evaluate(() => {
    let ov=null;
    document.querySelectorAll('body div').forEach(d=>{ const t=(d.textContent||'').replace(/\s+/g,''); if(!ov && t.startsWith('CRAFTINGAPPSLINEUP')) ov=d; });
    if(!ov) return {err:'not found'};
    const labels=[...ov.querySelectorAll('a')].map(a=>{ const c=getComputedStyle(a), r=a.getBoundingClientRect(); const inner=a.firstElementChild; const ic=inner?getComputedStyle(inner):null;
      return {href:a.getAttribute('href'), txt:a.textContent.trim(), x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height), opacity:c.opacity, transform:c.transform,
        inner: inner?{cls:inner.className, size:ic.fontSize, weight:ic.fontWeight, stretch:ic.fontStretch, ls:ic.letterSpacing, tt:ic.textTransform, fam:ic.fontFamily.split(',')[0], color:ic.color}:null}; });
    return { cls: ov.className, html: ov.outerHTML.slice(0,3500), labels };
  });
  fs.writeFileSync('overlay.json',JSON.stringify(data,null,2));
  console.log('ok');
  await browser.close();
})();
