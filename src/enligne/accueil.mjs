// Page d'arrivée : compte, puis création du personnage, puis entrée dans la ville.
import * as T from 'three';
import {CORPS,COIFFES,LUNETTES,PSEUDO,SACS,TEINTES,hasard,nettoyer} from './apparence.mjs';
import {creerCorps} from './corps.mjs';
const $=i=>document.getElementById(i),actifs=JSON.parse($('actifs').textContent),url=new URLSearchParams(location.search),attente=ms=>new Promise(f=>setTimeout(f,ms));
const api=async(m,c,b)=>{const r=await fetch('/api/'+c,{method:m,headers:b?{'content-type':'application/json'}:{},body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.erreur||'Le serveur ne répond pas.'),{statut:r.status});return j};
let moi=null,cfg=null,nouveau=!!url.get('invitation')||!localStorage.getItem('morges.connu'),compte=null;
try{moi=await api('GET','moi')}catch{}
if(moi&&!url.has('perso'))location.replace('/jeu');
else if(moi){cfg=moi.perso;creation()}
else{$('entree').hidden=false;onglet(nouveau)}
function onglet(n){nouveau=n;$('o-nouveau').setAttribute('aria-selected',n);$('o-retour').setAttribute('aria-selected',!n);$('l-invitation').hidden=!n||!!url.get('invitation');$('compte').mdp.autocomplete=n?'new-password':'current-password';$('valider').textContent=n?'Créer mon personnage':'Entrer dans Morges';$('note').textContent=n?'Note ton mot de passe : il n’y a pas d’e-mail pour le récupérer. Les autres joueurs voient ton nom et ton personnage.':'Mot de passe oublié ? Demande à la personne qui t’a invité.';$('erreur').textContent=''}
$('o-nouveau').onclick=()=>onglet(true);$('o-retour').onclick=()=>onglet(false);
$('compte').onsubmit=async e=>{e.preventDefault();const f=$('compte'),d={pseudo:f.pseudo.value.trim(),mdp:f.mdp.value,invitation:url.get('invitation')||f.invitation.value.trim()};
 if(!PSEUDO.test(d.pseudo))return $('erreur').textContent='Ton nom : 2 à 20 lettres ou chiffres.';if(d.mdp.length<8)return $('erreur').textContent='Mot de passe : 8 caractères au minimum.';if(nouveau&&!d.invitation)return $('erreur').textContent='Il faut un code d’invitation.';
 if(nouveau){compte=d;cfg=hasard();$('entree').hidden=true;return creation()}
 $('valider').disabled=true;try{await api('POST','connexion',d);localStorage.setItem('morges.connu','1');const m=await api('GET','moi');location.href=Object.keys(m.sauvegarde).length?'/jeu':'/?perso'}catch(x){$('erreur').textContent=x.message;$('valider').disabled=false}};
// ---- Création
function creation(){
 $('creation').hidden=false;$('titre').textContent=compte?compte.pseudo+', à quoi ressembles-tu ?':'Ton personnage';$('entrer').textContent=compte?'Arriver à la gare de Morges':'Garder ce personnage';
 // La ville se charge pendant que le joueur choisit.
 (async()=>{await attente(2500);for(const f of actifs.precharger)try{await (await fetch(f,{priority:'low'})).arrayBuffer()}catch{}})();
 const toile=$('scene').firstChild,gl=new T.WebGLRenderer({canvas:toile,antialias:true,alpha:true,preserveDrawingBuffer:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,40);gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
 scene.add(new T.HemisphereLight('#fff6ea','#5b6b78',2.1));const l=new T.DirectionalLight('#fff1dc',2.6);l.position.set(-2.2,3.6,-3.4);l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-1.4,right:1.4,top:2.4,bottom:-1});scene.add(l);const l2=new T.DirectionalLight('#9ec7e6',1.1);l2.position.set(3,2,2);scene.add(l2);
 const sol=new T.Mesh(new T.CylinderGeometry(.78,.84,.09,48),new T.MeshStandardMaterial({color:'#8d8378',roughness:.95}));sol.position.y=-.045;sol.receiveShadow=true;scene.add(sol);
 let corps=null,tour=0,angle=.35,prise=null,pres=0,vise=0,marche=0,avant=performance.now();
 async function refaire(){cfg=nettoyer(cfg);marquer();const n=++tour;try{const c=await creerCorps(cfg,actifs);if(n!==tour)return c.liberer();corps?.liberer();corps=c;scene.add(c.g)}catch(e){console.error(e);$('erreur2').textContent='Ce personnage n’a pas pu être chargé.'}}
 function image(t){const dt=Math.min(.1,(t-avant)/1000);avant=t;const w=toile.clientWidth,h=toile.clientHeight,r=gl.getPixelRatio();if(toile.width!==Math.round(w*r)||toile.height!==Math.round(h*r)){gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  pres+=(vise-pres)*(1-Math.exp(-dt*7));const H=cfg.taille,d=(5.4-4*pres)*Math.max(1,.62/cam.aspect),y=H*.42+(H*.9-H*.42)*pres;cam.position.set(0,y+.12*(1-pres),-d);cam.lookAt(0,y,0);
  if(corps){marche=Math.max(0,marche-dt);corps.g.rotation.y=angle;corps.animer(dt,marche>0?1.35:0)}gl.render(scene,cam);requestAnimationFrame(image)}
 requestAnimationFrame(image);
 toile.onpointerdown=e=>{prise=e.clientX;toile.setPointerCapture(e.pointerId)};toile.onpointermove=e=>{if(prise!==null){angle+=(e.clientX-prise)*.011;prise=e.clientX}};toile.onpointerup=toile.onpointercancel=()=>prise=null;
 $('visage').onclick=()=>{vise=vise?0:1;$('visage').textContent=vise?'Voir en entier':'Voir le visage'};$('hasard').onclick=()=>{cfg=hasard();marche=2.4;refaire()};
 // Réglages
 const choix=$('choix'),bloc=t=>{const s=document.createElement('section'),h=document.createElement('h3');h.textContent=t;s.append(h);choix.append(s);return s},B=[];
 const bouton=(p,k,v,nom)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',nom);b.title=nom;b.onclick=()=>{cfg={...cfg,[k]:v};if(k==='corps')marche=2;refaire()};p.append(b);B.push([b,k,v]);return b};
 const grille=(s,c)=>{const d=document.createElement('div');d.className=c;s.append(d);return d};
 const gc=grille(bloc('Silhouette'),'corps');for(const [k,n] of Object.entries(CORPS))bouton(gc,'corps',k,n);
 const NOMS={peau:'Peau',cheveux:'Cheveux et barbe',haut:'Haut',bas:'Bas',chaussures:'Chaussures'};
 for(const k in NOMS){const g=grille(bloc(NOMS[k]),'teintes');for(const c of TEINTES[k]){const b=bouton(g,k,c,c?NOMS[k]+' '+c:NOMS[k]+' d’origine');if(c)b.style.background=c;else{b.className='origine';b.textContent='D’origine'}}}
 const puces=(t,k,D)=>{const g=grille(bloc(t),'puces');for(const [v,n] of Object.entries(D))bouton(g,k,v,n).textContent=n;return g.parentNode};
 puces('Lunettes','lunettes',LUNETTES);const sc=puces('Couvre-chef','coiffe',COIFFES),ss=puces('Sac','sac',SACS),st=bloc('Couleur du couvre-chef et du sac'),g=grille(st,'teintes');for(const c of TEINTES.haut.slice(1))bouton(g,'couleurCoiffe',c,'Couleur '+c).style.background=c;
 const jauges=[];for(const [k,t,a,b,p,f] of [['taille','Taille',1.5,2.02,.01,v=>v.toFixed(2).replace('.',' m ')],['carrure','Carrure',.86,1.24,.01,v=>v<.95?'Mince':v<1.06?'Moyenne':v<1.15?'Forte':'Très forte']]){const s=bloc(t);s.firstChild.className='jauge';const n=document.createElement('span'),i=document.createElement('input');s.firstChild.append(n);Object.assign(i,{type:'range',min:a,max:b,step:p});i.setAttribute('aria-label',t);let m;i.oninput=()=>{cfg={...cfg,[k]:+i.value};n.textContent=f(+i.value);clearTimeout(m);m=setTimeout(refaire,140)};s.append(i);jauges.push(()=>{i.value=cfg[k];n.textContent=f(cfg[k])})}
 function marquer(){for(const [b,k,v] of B)b.setAttribute('aria-pressed',String(cfg[k]===v));for(const j of jauges)j();sc.hidden=['papi','mamie'].includes(cfg.corps);ss.hidden=cfg.corps==='rocker';st.hidden=(cfg.coiffe==='aucun'||sc.hidden)&&(cfg.sac==='aucun'||ss.hidden)}
 refaire().then(async()=>{ // vignettes des silhouettes
  const v=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});v.setSize(132,220);const s=new T.Scene(),c=new T.PerspectiveCamera(22,.6,.1,20);s.add(new T.HemisphereLight('#fff','#67757f',2.6));const d=new T.DirectionalLight('#fff',2);d.position.set(-1,2,-3);s.add(d);c.position.set(0,.98,-5);c.lookAt(0,.93,0);
  for(const [b,k,n] of B.filter(q=>q[1]==='corps'))try{const p=await creerCorps({corps:n},actifs);p.g.rotation.y=.35;s.add(p.g);v.render(s,c);const i=new Image();i.alt='';i.src=v.domElement.toDataURL();b.append(i);p.liberer()}catch{}v.dispose()});
 $('reglages').onsubmit=async e=>{e.preventDefault();$('entrer').disabled=true;$('erreur2').textContent='';try{if(compte){await api('POST','inscription',{...compte,perso:cfg});localStorage.setItem('morges.connu','1')}else await api('PUT','perso',cfg);location.href='/jeu'}catch(x){$('entrer').disabled=false;if(compte&&[409,403,400].includes(x.statut)){$('creation').hidden=true;$('entree').hidden=false;$('erreur').textContent=x.message;compte=null;gl.setAnimationLoop(null);location.hash='';choix.innerHTML='';tour++}else $('erreur2').textContent=x.message}};
}
