from launch import launch
from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parent
errors=[]
with sync_playwright() as pw:
 b=launch(pw)
 p=b.new_page(offline=True,viewport={'width':970,'height':670})
 p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',str(e))))
 p.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
 p.goto((root/'test.html').as_uri())
 p.wait_for_function('!!window.testAPI',timeout=85000)
 key=p.keyboard.press
 click=lambda css:p.locator(css).click(timeout=22000)
 state=lambda:p.evaluate('pocketState()')
 def shot(name):
  p.screenshot(path=root/(name+'.png'),timeout=45000)
  if name in ['telephone','voiture']:
   (root.parent.parent/('Apercu-'+name.capitalize()+'.png')).write_bytes((root/(name+'.png')).read_bytes())
 key('i');click('[data-phone-open]');shot('telephone')
 click('[data-app="Contacts"]');click('[data-new]')
 p.locator('#cname').fill('Lise');click('#contact-form button')
 assert state()['contacts']==1
 click('#ph-home');click('[data-app=store]');click('[data-install="Plans"]')
 assert 'Plans' in state()['installed']
 click('#ph-home');click('[data-app="Photos"]');click('[data-camera]')
 assert state()['photos']==1
 click('#phone-end')
 print('Phone OK',state())
 key('m');click('[data-layer="playground"]');shot('plan')
 click('[data-view="8"]')
 p.wait_for_function("!document.querySelector('#meeting-panel').hidden",timeout=35000)
 key('v');click('[data-meet="add"]');click('[data-meet="bye"]')
 assert state()['contacts']==2
 print('NPC OK',state())
 key('v');click('[data-meet="laser"]');click('[data-meet="go"]')
 p.locator('#laser-target').wait_for(state='visible',timeout=33000)
 shot('defi')
 p.locator('#laser-target').click(force=True,timeout=30000)
 p.wait_for_function("document.querySelector('#laser-stats').textContent.includes('10 pts')",timeout=30000)
 key('l');assert p.locator('#laser-game').is_hidden()
 print('Laser OK')
 p.evaluate("testAPI.reset()");key('f')
 p.locator('#driveHUD').wait_for(state='visible',timeout=30000);shot('voiture')
 assert p.evaluate('testAPI.pos()[3]')==0
 key('f')
 p.reload()
 p.wait_for_function('!!window.testAPI',timeout=85000)
 print('Reload',state())
 assert state()['contacts']==2 and state()['photos']==1
 assert not errors,errors
 b.close()
