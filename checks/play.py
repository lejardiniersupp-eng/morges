from pathlib import Path
import json,time
from playwright.sync_api import sync_playwright
pdir=Path(__file__).parent.resolve()
errors=[]
with sync_playwright() as pw:
 from launch import launch
 browser=launch(pw)
 p=browser.new_page(offline=True,viewport={'width':780,'height':515})
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)))
 p.goto((pdir/'test.html').as_uri())
 p.wait_for_function("!!window.testAPI",timeout=180000)
 api=lambda expr:p.evaluate("testAPI."+expr)
 result=p.evaluate("""()=>{let res={forward:testAPI.bridge(1),back:testAPI.bridge(-1),centralIn:testAPI.central(1),centralOut:testAPI.central(-1),routes:testAPI.routes(),tour:testAPI.all()};testAPI.reset();return res}""")
 result['streets']=api('streetAudit()')
 assert result['streets']['badWalks']==0 and result['streets']['walkers']>100
 assert result['streets']['postsOnRoad']==0
 assert result['streets']['hedge'] and result['streets']['noEntry']
 print(result,flush=True)
 (pdir/'audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
 p.keyboard.press('f')
 assert api('pos()')[3]==0
 print(api('test(["z"],90)'),flush=True)
 api('stop()');p.keyboard.press('f')
 assert api('pos()')[3] is None
 p.keyboard.press('g')
 print('Station',api('pos()'),flush=True)
 assert abs(api('pos()')[0]+179)<1
 assert not api('pos()')[5]
 p.keyboard.press('m')
 p.locator('[data-view="1"]').click()
 assert abs(api('pos()')[0]+223)<1
 api('save()')
 p.reload()
 p.wait_for_function("!!window.testAPI",timeout=180000)
 assert abs(api('pos()')[0]+223)<1
 p.keyboard.press('Escape');p.locator('#quality').click();p.locator('#play').click()
 p.keyboard.press('r')
 print('Recovery',api('pos()'),flush=True)
 assert not api('pos()')[5]
 assert result['centralIn']['end'][0]>42 and result['centralOut']['end'][0]<-32
 assert result['tour']==[False,11]
 assert len(result['routes'])==11
 for stop,distance,conflicts,_,jump,_ in result['routes']:
  assert distance>0 and conflicts==0 and jump<.5,(stop,distance,conflicts,jump)
 assert not errors,errors
 for n in ['forward','back']:
  assert result[n]['speed']>3 and result[n]['maxdiff']<.36 and result[n]['clearance']>3.1
 browser.close()
 print("Tests OK")
