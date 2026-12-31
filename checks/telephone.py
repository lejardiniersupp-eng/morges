# Essai sur un téléphone simulé (écran tactile, version légère) : inscription, manche, regard à deux doigts, parole, voiture, paysage.
#   python -X utf8 checks/telephone.py [dossier des captures] [--garder]
import math,os,shutil,subprocess,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from launch import launch
S=Path(__file__).resolve().parent.parent;D=S/'serveur/donnees-telephone';PORT=8864;U=f'http://127.0.0.1:{PORT}'
A=[a for a in sys.argv[1:] if a!='--garder'];sortie=Path(A[0]) if A else S/'checks';sortie.mkdir(exist_ok=True)
if '--garder' not in sys.argv:subprocess.run(['node','build.mjs','--enligne','--test'],cwd=S,check=True)
shutil.rmtree(D,ignore_errors=True);env={**os.environ,'PORT':str(PORT),'DATA_DIR':str(D),'RACINE':str(S/'serveur/essai')}
subprocess.run(['node','main.mjs','invitation','essai-2026'],cwd=S/'serveur',env=env,check=True,capture_output=True)
srv=subprocess.Popen(['node','main.mjs'],cwd=S/'serveur',env=env,stderr=subprocess.DEVNULL);fautes=[]
def ok(c,t):
    print('OK  ' if c else 'RATÉ',t,flush=True)
    if not c:fautes.append(t)
try:
    time.sleep(1)
    with sync_playwright() as pw:
        b=launch(pw);o={k:v for k,v in pw.devices['iPhone 13'].items() if k!='default_browser_type'};p=b.new_context(**o).new_page();p.set_default_timeout(90000)
        p.on('pageerror',lambda e:(print('ERREUR',e,flush=True),fautes.append(str(e))))
        def attendre(e,t=30):
            fin=time.time()+t
            while time.time()<fin:
                try:
                    if p.evaluate(e):return True
                except Exception:pass
                p.wait_for_timeout(200)
            return False
        photo=lambda n:p.screenshot(path=str(sortie/('telephone-'+n+'.png')));moi=lambda:p.evaluate('testAPI.enLigne.moi()')
        p.goto(U+'/?invitation=essai-2026');p.fill('[name=pseudo]','Lou');p.fill('[name=mdp]','motdepasse1');p.tap('#valider');ok(attendre("document.querySelector('#scene').classList.contains('vivant')",60),'personnage visible')
        p.tap('#entrer');ok(attendre('!!window.testAPI?.enLigne&&testAPI.enLigne.lie()',400),'dans la ville');p.wait_for_timeout(1500);photo('gare')
        m=p.evaluate('testAPI.memoire()');print('formes',round(m['geo']),'Mo, images',round(m['tex']),'Mo');ok(m['geo']<380 and m['tex']<220,'mémoire tenue')
        ok(p.evaluate("getComputedStyle(document.querySelector('#pad')).display")=='none' and p.is_visible('#manche'),'manche à la place des flèches')
        c=p.context.new_cdp_session(p);q=p.locator('#manche').bounding_box();x=q['x']+q['width']/2;y=q['y']+q['height']/2
        doigts=lambda t,*l:c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':a,'y':z,'id':i} for i,(a,z) in enumerate(l)]})
        a=moi();doigts('touchStart',(x,y));doigts('touchMove',(x,y-60));p.wait_for_timeout(2500);doigts('touchStart',(x,y-60),(250,300));doigts('touchMove',(x,y-60),(330,300));p.wait_for_timeout(600);doigts('touchEnd');e=moi()
        ok(math.hypot(a[0]-e[0],a[2]-e[2])>2,'le pouce fait marcher');p.wait_for_timeout(700);f=moi();p.wait_for_timeout(700);g=moi();ok(math.hypot(f[0]-g[0],f[2]-g[2])<.05,'doigt levé : arrêt')
        p.tap('#g-parler');p.keyboard.type('Bonjour Morges');ok(p.input_value('#causerie input')=='Bonjour Morges','écrire avec la bulle');p.keyboard.press('Enter');ok(attendre("document.querySelector('#causerie').textContent.includes('Bonjour Morges')"),'message envoyé');ok(p.is_visible('#manche'),'le manche revient')
        p.tap('#g-idee');p.wait_for_selector('#q2');photo('proposer');p.tap('#liaison [data-fermer]')
        for j,_ in p.evaluate('testAPI.enLigne.voitures()'):
            v=p.evaluate(f'testAPI.enLigne.auto({j})')
            for s in(1,-1):
                p.evaluate(f'testAPI.enLigne.aller({v[0]+math.cos(v[2])*1.9*s},{v[1]+math.sin(v[2])*1.9*s},{v[2]})');p.wait_for_timeout(500)
                if p.is_visible('#action'):p.tap('#action');p.wait_for_timeout(700)
                if moi()[3]>=0:break
            if moi()[3]>=0:break
        ok(moi()[3]>=0 and attendre("!document.querySelector('#g-frein').hidden",5),'en voiture, le frein apparaît');photo('voiture')
        p.set_viewport_size({'width':760,'height':350});p.wait_for_timeout(1500);photo('paysage');ok(p.evaluate('document.documentElement.scrollWidth')<=760,'paysage sans débordement');b.close()
finally:srv.kill();srv.wait();shutil.rmtree(D,ignore_errors=True)
print('TOUT EST BON' if not fautes else 'À REVOIR',fautes);sys.exit(bool(fautes))
