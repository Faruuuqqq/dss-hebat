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
    const res=[];
    [[1120,122],[1200,128],[1300,132]].forEach(([x,y])=>{
      let el=document.elementFromPoint(x,y); const chain=[];
      for(let i=0;i<4&&el;i++){const c=getComputedStyle(el);const a=getComputedStyle(el,'::after');const b=getComputedStyle(el,'::before');
        chain.push({tag:el.tagName,cls:(el.className||'').toString().slice(0,120),txt:(el.textContent||'').replace(/\s+/g,' ').trim().slice(0,30),size:c.fontSize,tt:c.textTransform,
          after:{content:a.content,size:a.fontSize,tt:a.textTransform,ls:a.letterSpacing,fam:a.fontFamily,weight:a.fontWeight,transform:a.transform,pos:a.position},
          before:{content:b.content,size:b.fontSize,tt:b.textTransform}});
        el=el.parentElement;}
      res.push({pt:[x,y],chain});
    });
    return res;
  });
  console.log(JSON.stringify(out,null,1));
  await browser.close();
})();
