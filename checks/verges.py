from playwright.sync_api import sync_playwright
from pathlib import Path
from launch import launch
import sys,json
with sync_playwright() as pw:
 b=launch(pw)
 p=b.new_page(offline=True,viewport={'width':900,'height':560})
 p.on('pageerror',lambda e: print(e,e.stack,flush=True))
 p.on('console',lambda e: print(e.text[:180]) if e.type=='error' else None)
 p.goto(Path(__file__).with_name('test.html').as_uri())
 p.wait_for_function('!!window.testAPI',timeout=180000)
 q=p.evaluate('testAPI.gareDetail()');print(json.dumps(q),flush=True)
 r=p.evaluate('testAPI.edges()');print(json.dumps(r),flush=True)
 w=p.evaluate('testAPI.west()');print(json.dumps(w),flush=True)
 if 'strict' in sys.argv:
  assert all(h<.25 and delta<.06 and fail is None for name,direction,h,delta,fail in q["paths"]),q["paths"]
  assert all(q["railHits"]) and q["rampCount"]==13
  assert q["contacts"]==[True,True,True,False,False]
  assert q["lower"] and all(clear>3.5 and not blocked and dh==0 for clear,blocked,dh in q["lower"])
  assert not any(v[-1] for v in q["spots"]) and len(q["shelter"])==1
  assert not w["lully"],w["lully"]
  assert all(t*s>=32 and clear>3.2 and jump<.35 and abs(m-27.78)<.2 for i,s,t,clear,jump,m,x,z in w['runs'])
  assert all(n==0 and jump<.35 for k,jump,n,first in w['walks'])
  assert all(n==0 and diff<.35 for i,n,diff,hits in r['report'])
  assert not r['gaps'] and not r['bad'] and r['guards']>1000
  assert r['stops']>10 and r['crossings']>100
 b.close()
