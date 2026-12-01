const { chromium } = require('playwright-core');
const EXEC = process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome';
(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  const page = await ctx.newPage();
  await page.goto('https://getartcraft.com/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.evaluate(async () => { for (let y=0;y<document.body.scrollHeight;y+=700){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));} window.scrollTo(0,0); });
  await page.waitForTimeout(1000);
  for (const [i,y] of [0,900,1800,4600,5500,6100].entries()) {
    await page.evaluate(v => window.scrollTo(0, v), y);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/dark-${i}.png`, timeout: 60000, animations: 'disabled' });
  }
  const v = await page.evaluate(() => { const cs = getComputedStyle(document.documentElement); return ['--bg','--bg-raised','--bg-sunken','--ink','--muted','--faint','--line','--accent','--accent-ink'].map(k=>k+'='+cs.getPropertyValue(k).trim()); });
  console.log(v.join('\n'));
  await browser.close();
})();
