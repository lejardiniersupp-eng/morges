"""Îlot Sud et quartier des Halles : marches de la place, portique, passages couverts et cour se parcourent à pied, sans mur invisible ni saut."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from launch import launch
R=.5**.5
def monde(t,d):return [-207.7966+R*(t+d),-463.5261+R*(d-t)]
def plan(x,y):return [.0873934*x-.00485056*y-9.08685,.00485056*x+.0873934*y+50.01783]
# nom : départ, but, arrivée attendue (vrai) ou arrêt avant le but (faux)
TRAJETS={
 'descendre les marches':[[46,43],[46,51.5],True],'remonter les marches':[[46,51.5],[46,42],True],
 'marches de la rue Centrale':[[64.5,36],[57.5,36],True],'marches ouest':[[11,43],[11,50],True],
 'traverser le portique':[plan(265,30),plan(265,92),True],'longer le portique':[plan(770,72),plan(66,72),True],
 'vitrine du portique':[plan(265,72),plan(265,130),False],'poteau du portique':[plan(371,22),plan(371,62),False],
 'passage de la rue de la Gare':[plan(20,325),plan(225,368),True],'passage de la rue Centrale':[plan(880,236),plan(700,280),True],
 'traverser la cour':[plan(690,287),plan(545,245),True],'jardin de la cour':[plan(520,300),plan(620,330),False],
 'passage des Halles':[[95.2,30],[98,52],True],'passage de l’école':[[196.5,54],[201.8,73.4],True],
 'trottoir couvert côté voies':[[190,10.3],[218,6.9],True],'mur brun des Halles':[[140,24],[140,34],False],
 'mur du bâtiment des voies':[[150,16],[150,5],False],'balustrades blanches':[[135,92],[135,80],False],
 'bac planté':[[20.2,42],[20.2,47],False],'façade rue du Sablon':[plan(300,632),plan(300,560),False],'rampe du parking':[plan(737,632),plan(737,575),True]}
JS="""([a,b])=>{const cap=Math.atan2(b[0]-a[0],-(b[1]-a[1]));testAPI.place(a[0],a[1],cap,.2);let p=testAPI.test([],1),saut=0,bas=p[2],haut=p[2];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);let fait=0,fige=0;
 for(let i=0;i<4000&&fait<L-.35&&fige<150;i++){const q=testAPI.test(['z'],1);saut=Math.max(saut,Math.abs(q[2]-p[2]));bas=Math.min(bas,q[2]);haut=Math.max(haut,q[2]);const n=Math.hypot(q[0]-a[0],q[1]-a[1]);fige=n<=fait+.0004?fige+1:0;fait=Math.max(fait,n);p=q}
 return {fait:+fait.toFixed(2),sur:+L.toFixed(2),saut:+saut.toFixed(3),bas:+bas.toFixed(2),haut:+haut.toFixed(2)}}"""
def main():
 with sync_playwright() as pw:
  b=launch(pw);p=b.new_page(offline=True,viewport={'width':780,'height':515});err=[]
  p.on('pageerror',lambda e:err.append(str(e)))
  p.goto((Path(__file__).resolve().parent/'test.html').as_uri());p.wait_for_function('!!window.testAPI',timeout=240000)
  faux=[]
  for n,(a,c,ok) in TRAJETS.items():
   r=p.evaluate(JS,[monde(*a),monde(*c)]);arrive=r['fait']>=r['sur']-.45
   if arrive!=ok or r['saut']>.24:faux.append(n)
   print(('OK  ' if n not in faux else 'NON ')+n,json.dumps(r),flush=True)
  # Chaque commerce garde sa propre façade détaillée, même quand des modules en retirent de la liste.
  C=json.loads((Path(__file__).resolve().parent.parent/'tiles'/'mesures.json').read_text(encoding='utf-8'))['commerces']
  vraies={(q[4],q[5],len(C['v'][str(i)]['p'])if str(i) in C['v'] else 0)for i,q in enumerate(C['d'])}
  melees=[q for q in p.evaluate('testAPI.facadesCommerces()')if tuple(q) not in vraies];print('façades de commerces mélangées :',len(melees),flush=True)
  if melees:faux.append('façades')
  b.close();assert not err,err;assert not faux,faux;print('Îlot Sud et Halles OK')
if __name__=='__main__':main()
