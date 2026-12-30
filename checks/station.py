from pathlib import Path
from playwright.sync_api import sync_playwright
from launch import launch
pdir=Path(__file__).resolve().parent
errors=[]
with sync_playwright() as pw:
 b=launch(pw)
 p=b.new_page(offline=True,viewport={'width':960,'height':560})
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((pdir/'test.html').as_uri())
 p.wait_for_function("!!window.testAPI",timeout=180000)
 for i in range(3):
  q=p.evaluate('i=>testAPI.station(i)',i);print(i,q,flush=True)
  # Quai réellement rejoint : par l'escalier du bâtiment (1), par la rampe puis par l'escalier (2/3, 4/5).
  ligne=[-17,-35.17,-49.79][i]
  assert abs(q['a'][1]-ligne)<.12 and abs(q['c'][1]-ligne)<.6,q
  if i==0:assert abs(q['b'][1]+22)<.12 and abs(q['b'][2]-10.15)<.02,q
  else:assert abs(q['b'][0]-79)<.09 and abs(q['e'][0]-26)<.09 and all(abs(q[k][2]-10.2)<.02 for k in 'be'),q
  assert abs(q['d'][1]-7.5)<.1,q
 p.evaluate('testAPI.station(1,true)')
 p.screenshot(path=pdir/'voie.png')
 assert not errors,errors
 b.close()
