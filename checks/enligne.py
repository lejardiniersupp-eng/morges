# Essai de la version en ligne : un vrai navigateur et un second joueur simulé (checks/joueur.mjs).
# Inscription, personnage, rencontre, parole, téléphone, voiture, sauvegarde, proposition, administration.
import json,math,os,queue,shutil,subprocess,sys,threading,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from launch import launch
S=Path(__file__).resolve().parent.parent;D=S/'serveur/donnees-essai';PORT=8861;U=f'http://127.0.0.1:{PORT}'
sortie=Path(sys.argv[1]) if len(sys.argv)>1 else S/'checks';sortie.mkdir(exist_ok=True)
if '--garder' not in sys.argv:subprocess.run(['node','build.mjs','--enligne','--test'],cwd=S,check=True)
shutil.rmtree(D,ignore_errors=True)
env={**os.environ,'PORT':str(PORT),'DATA_DIR':str(D),'RACINE':str(S/'serveur/essai')}
for a in(['invitation','essai-2026'],['admin','Chef','motdepasse1']):subprocess.run(['node','main.mjs',*a],cwd=S/'serveur',env=env,check=True,capture_output=True)
srv=subprocess.Popen(['node','main.mjs'],cwd=S/'serveur',env=env,stderr=subprocess.DEVNULL)
fautes=[];debut=time.time()
def ok(c,t):
    print(f'{time.time()-debut:6.1f}','OK  ' if c else 'RATÉ',t,flush=True)
    if not c:fautes.append(t)
class Joueur:
    def __init__(s,nom):
        s.p=subprocess.Popen(['node',str(S/'checks/joueur.mjs'),U,nom,'essai-2026'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,encoding='utf-8');s.q=queue.Queue();threading.Thread(target=lambda:[s.q.put(json.loads(l)) for l in s.p.stdout],daemon=True).start()
    def dire(s,**o):s.p.stdin.write(json.dumps(o)+'\n');s.p.stdin.flush()
    def attendre(s,f,t=15):
        fin=time.time()+t
        while time.time()<fin:
            try:m=s.q.get(timeout=.2)
            except queue.Empty:continue
            if f(m):return m
    def api(s,c,m='GET',corps=None):s.dire(api=c,methode=m,corps=corps);return s.attendre(lambda q:q['t']=='api')
    def etre(s,x,y,z,a=0,v=0,auto=-1):s.dire(t='p',p=[x,y,z,a,v,auto])
try:
    time.sleep(1)
    with sync_playwright() as pw:
        b=launch(pw)
        p=b.new_page(viewport={'width':1100,'height':680});p.set_default_timeout(90000)
        p.on('pageerror',lambda e:(print('ERREUR',e,flush=True),fautes.append(str(e))))
        p.on('console',lambda m:print(m.type,m.text[:300],flush=True) if m.type=='error' and '401' not in m.text and '403' not in m.text else None)
        api=lambda e:p.evaluate('testAPI.enLigne.'+e)
        def attendre(e,t=20):
            fin=time.time()+t
            while time.time()<fin:
                try:
                    if p.evaluate(e):return True
                except Exception:pass
                p.wait_for_timeout(150)
            return False
        photo=lambda n:p.screenshot(path=str(sortie/('enligne-'+n+'.png')))
        entrer=lambda:attendre('!!window.testAPI?.enLigne&&testAPI.enLigne.lie()',400)
        # Compte et personnage
        p.goto(U+'/?invitation=essai-2026');p.fill('[name=pseudo]','Alix');p.fill('[name=mdp]','court');p.click('#valider');ok('8 caractères' in p.text_content('#erreur'),'mot de passe trop court refusé');p.fill('[name=mdp]','motdepasse1');photo('entree');p.click('#valider')
        ok(attendre("document.querySelector('#scene').classList.contains('vivant')",90),'personnage visible en 3D');ok(p.evaluate("[...document.querySelectorAll('.corps img')].filter(i=>i.naturalWidth>50).length")==10,'dix portraits affichés')
        p.click('[title="Femme en pull"]');p.wait_for_timeout(1200);photo('creation');p.click('#r-tete');p.wait_for_timeout(1300);photo('visage');p.click('#r-plus');p.click('[aria-label="Bonnet"]')
        p.goto(U+'/jeu');ok(attendre("document.querySelector('#creation')&&!document.querySelector('#creation').hidden"),'page rechargée : la création reprend, le compte est gardé');attendre("document.querySelector('#scene').classList.contains('vivant')",60)
        p.evaluate("document.querySelector('#scene canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()");ok(attendre("getComputedStyle(document.querySelector('#portrait')).visibility==='visible'",5),'3D coupée : le portrait reste visible');ok(attendre("document.querySelector('#scene').classList.contains('vivant')",60),'la 3D revient seule')
        p.click('[title="Femme en pull"]')
        p.set_viewport_size({'width':390,'height':780});p.wait_for_timeout(700);photo('mobile');ok(p.evaluate('document.documentElement.scrollWidth')<=390,'création sans débordement sur téléphone');p.set_viewport_size({'width':1100,'height':680})
        t=time.time();p.click('#entrer');ok(entrer(),f'dans la ville en {time.time()-t:.0f} s');m=api('moi()');ok(abs(m[0]+179)<8 and abs(m[2]+469)<8,'arrivée à la gare');x,y,z=m[:3]
        # Rencontre
        N=Joueur('Noé');ok(N.attendre(lambda q:q['t']=='pret'),'second joueur relié');e=N.attendre(lambda q:q['t']=='b' or q['t']=='etat' and q['joueurs'] and q['joueurs'][0]['p']);ok(e,'Noé reçoit la place d’Alix');N.etre(x+6,y,z-6,2.3);ok(attendre("testAPI.enLigne.autres().some(j=>j.vu&&j.montre&&j.corps)",40),'Alix voit Noé')
        for k in range(24):N.etre(x+6-k*.19,y,z-6+k*.19,-2.35,1.5);p.wait_for_timeout(125)
        N.etre(x+1.6,y,z-1.6,-2.35);ok(attendre(f"(()=>{{const q=testAPI.enLigne.autres()[0];return Math.hypot(q.x-({x+1.6}),q.z-({z-1.6}))<.05}})()"),'Noé marche jusqu’à Alix');api(f'aller({x},{z},.78)');p.wait_for_timeout(800)
        N.dire(t='dit',texte='Salut ! On va prendre un café ici ?');ok(attendre("testAPI.enLigne.autres()[0].mot&&document.querySelector('#causerie').textContent.includes('café ici')"),'Alix entend Noé');photo('rencontre')
        p.keyboard.press('Enter');p.keyboard.type('Volontiers, vtijo !');ok(p.input_value('#causerie input')=='Volontiers, vtijo !','le texte s’écrit en entier');p.keyboard.press('Enter');ok(N.attendre(lambda q:q['t']=='dit' and 'vtijo' in q['texte']),'Noé entend Alix');ok(not api('moi()')[4],'aucun menu ouvert en écrivant')
        ok(p.is_visible('#bonjour'),'« Parler à » proposé');p.keyboard.press('v');ok(p.is_visible('#liaison #n1'),'V ouvre la rencontre');p.click('#n1');ok(attendre("document.querySelector('#liaison').hidden"),'contact enregistré')
        # Téléphone
        p.keyboard.press('t');p.wait_for_timeout(400);p.evaluate("morgesTelephone('fil','1003','Noé')");p.wait_for_selector('#filform input');p.fill('#filform input','Rendez-vous au Moulin à 20 h');p.keyboard.press('Enter');ok(N.attendre(lambda q:q['t']=='sms' and 'Moulin' in q['texte']),'message reçu par Noé')
        N.api('messages','POST',{'a':'1002','texte':'J’arrive'});ok(attendre("document.querySelector('#phone').textContent.includes('J’arrive')"),'réponse visible dans le téléphone');photo('sms')
        for _ in range(3):
            if api('moi()')[4]:p.keyboard.press('Escape');p.wait_for_timeout(300)
        ok(not api('moi()')[4],'téléphone fermé')
        # Voiture conduite par l'autre
        i=api('voitures()')[0][0];c=api(f'auto({i})')
        for k in range(20):N.etre(c[0]+k*.5,y,c[1],c[2],8,i);p.wait_for_timeout(110)
        ok(attendre(f"(()=>{{const c=testAPI.enLigne.auto({i}),q=testAPI.enLigne.autres()[0];return q.auto==={i}&&Math.abs(c[0]-({c[0]+9.5}))<.1}})()"),'la voiture de Noé bouge chez Alix');N.etre(c[0]+9.5,y,c[1]+2,0);ok(attendre("testAPI.enLigne.autres()[0].auto===-1"),'Noé redescend')
        # Alix conduit : Noé reçoit le numéro de la voiture
        fait=False
        for j,_ in api('voitures()'):
            q=api(f'auto({j})')
            for s in(1,-1):
                api(f'aller({q[0]+math.cos(q[2])*1.9*s},{q[1]+math.sin(q[2])*1.9*s},{q[2]})');p.wait_for_timeout(250);p.keyboard.press('f');p.wait_for_timeout(500)
                if api('moi()')[3]>=0:fait=True;break
            if fait:break
        ok(fait and N.attendre(lambda q:q['t']=='b' and any(l[-1]>=0 for l in q['l'])),'Alix conduit, Noé le voit');p.keyboard.press('f');p.wait_for_timeout(600)
        # Proposition
        p.keyboard.press('o');p.wait_for_selector('#q2');p.fill('#q2','Le toit de la gare est trop foncé. vtjo');photo('proposition');p.click('#q5');ok(attendre("document.querySelector('#liaison').hidden"),'proposition envoyée')
        p.keyboard.press('j');p.wait_for_timeout(300);photo('liste');p.click('#liaison [data-voir]');p.wait_for_timeout(900);m=api('moi()');q=api('autres()')[0];ok(math.hypot(m[0]-q['x'],m[2]-q['z'])<4.5,'Alix rejoint Noé')
        r=p.evaluate("fetch('/api/admin/tout').then(r=>r.status)");ok(r==403,'administration fermée aux joueurs')
        # Sauvegarde
        avant=api('moi()');p.wait_for_timeout(17000);p.reload();ok(entrer(),'retour en ville');m=api('moi()');ok(math.hypot(avant[0]-m[0],avant[2]-m[2])<2,'partie retrouvée au même endroit');ok(attendre("testAPI.enLigne.autres().some(j=>j.vu)"),'Noé toujours là')
        N.p.stdin.close();ok(attendre("testAPI.enLigne.autres().length===0"),'Noé parti')
        # Administration
        p.context.clear_cookies();p.goto(U+'/');p.click('#o-retour');p.fill('[name=pseudo]','Chef');p.fill('[name=mdp]','motdepasse1');p.click('#valider');attendre("!document.querySelector('#creation').hidden");p.goto(U+'/admin');p.wait_for_selector('.prop');p.wait_for_timeout(600);photo('admin');p.fill('[data-r]','Vu, je corrige');p.click('[data-e="acceptée"]');ok(attendre("document.querySelector('.prop .etat').textContent==='acceptée'"),'proposition acceptée')
        b.close()
finally:
    srv.terminate();srv.wait();time.sleep(.3);shutil.rmtree(D,ignore_errors=True)
print('ÉCHEC' if fautes else 'TOUT EST BON',fautes);sys.exit(bool(fautes))
