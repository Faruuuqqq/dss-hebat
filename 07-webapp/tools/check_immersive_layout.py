from playwright.sync_api import sync_playwright
from pathlib import Path
import json,base64
root=Path.cwd();results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--allow-file-access-from-files'])
 for w,h in [(390,844),(768,1024),(1024,900),(1440,1000),(1920,1080)]:
  page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,reduced_motion='reduce');html=(root/'previews/phase40-layout.html').read_text().replace('src="models/jatinangor-twilight-poster.webp"','src="data:image/webp;base64,'+base64.b64encode((root/'public/models/jatinangor-twilight-poster.webp').read_bytes()).decode()+'"');page.set_content(html);page.wait_for_timeout(250)
  result=page.evaluate('''()=>{const stage=document.querySelector('.diorama-stage'),modes=document.querySelector('.immersive-modes40'),image=document.querySelector('.diorama-poster'),hero=document.querySelector('.hero');let rect=x=>({width:Math.round(x.getBoundingClientRect().width),height:Math.round(x.getBoundingClientRect().height),top:Math.round(x.getBoundingClientRect().top)});return {viewport:innerWidth,docWidth:document.documentElement.scrollWidth,stage:rect(stage),hero:rect(hero),modes:rect(modes),modeOverflow:modes.scrollWidth>modes.clientWidth,imageLoaded:image.complete&&image.naturalWidth>0}}''');results.append(result);assert result['docWidth']==w and not result['modeOverflow'] and result['imageLoaded'],result
  if w in (390,1440):page.locator('.hero').screenshot(path=str(root/'previews'/f'phase40-hero-{w}.png'))
  page.close()
 browser.close()
(root/'tests/layout-phase40.json').write_text(json.dumps({'method':'Static transpiled JSX from actual landing components with mocked React hooks, replacement icons/system font and actual poster/CSS; not a live Next or WebGL render.','results':results},indent=2));print(results)
