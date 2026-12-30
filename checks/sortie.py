"""Exercise the actual single-file game from disk with no connection."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
from launch import launch
game=Path(__file__).resolve().parents[2]/'Morges.html'
if '--candidate' in sys.argv:
 game=Path(__file__).resolve().with_name('sortie.html')
errors=[]
with sync_playwright() as pw:
 b=launch(pw)
 p=b.new_page(offline=True,viewport={'width':780,'height':515})
 p.set_default_timeout(75000)
 p.on('pageerror',lambda e:(errors.append(str(e)),print('Erreur',e,flush=True)))
 p.on('console',lambda m:(errors.append(m.text[:350]),print('Erreur console',m.text[:850],flush=True)) if m.type=='error' else None)
 p.goto(game.as_uri())
 # Le premier chargement inclut le décodage hors ligne et la compilation
 # des matériaux sur le moteur logiciel. Les interactions gardent leur délai.
 p.wait_for_function("()=>{const l=document.querySelector('#load');return l.hidden||l.textContent.startsWith('Chargement impossible')}",timeout=180000)
 assert p.locator('#load').is_hidden(),(p.locator('#load').text_content(),errors)
 assert not p.evaluate('!!window.testAPI || !!window.exportSector')
 p.keyboard.press('f')
 print('Entrée',p.locator('#toast').text_content(),flush=True)
 p.locator('#driveHUD').wait_for(state='visible')
 for ix,road in [(19,'Molliau'),(20,'Gare'),(21,'Lully')]:
  p.keyboard.press('m')
  p.locator(f'[data-view="{ix}"]').click()
  p.wait_for_function("s=>document.querySelector('#street').textContent.includes(s)",arg=road)
  assert p.locator('#driveHUD').is_visible()
  print(ix,p.locator('#street').inner_text(),flush=True)
 p.keyboard.press('f')
 p.locator('#driveHUD').wait_for(state='hidden')
 p.keyboard.press('m')
 p.locator('[data-view="22"]').click()
 p.wait_for_function("document.querySelector('#street').textContent.includes('Moulin')")
 print('Passerelle',p.locator('#street').inner_text(),flush=True)
 for ix in range(26,88):
  p.keyboard.press('m')
  p.locator(f'[data-view="{ix}"]').click()
  p.wait_for_function("!document.querySelector('#driveHUD').offsetWidth")
  if ix>=40:
   name=['Lonay','Avenue de Morges','Avenue de Morges','Grosse-Pierre','Lausanne','Genève','Gracieuse','Genève','Avenue de Morges','Rue de la Gare','Place de la Gare','Warnery','Warnery','Bellevue','Chanel','Chanel','Marcelin','Chenaillettaz','Grand-Rue','Grand-Rue','Chanel','Marcelin','Jean-Jacques Cart','Noyers','Charpentiers','Louis-de-Savoie','Grand-Rue','Grand-Rue','Pâquis','Plantées','Grand-Rue','Petite Caroline','Jean-Jacques Cart','Paderewski','Genève','Plantées','Stade','Plantées','Rue du Centre','Longeraie','Vergers','Tolochenaz','Couronne','Warnery','Monod','Grand-Rue','Vufflens','Moulin'][ix-40]
   p.wait_for_function("s=>document.querySelector('#street').textContent.includes(s)",arg=name)
  print(ix,p.locator('#street').inner_text(),flush=True)
 assert not errors,errors
 b.close()
 print('Fichier autonome OK')
