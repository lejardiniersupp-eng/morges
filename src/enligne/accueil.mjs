// Page d'arrivée : compte, puis création du personnage, puis entrée dans la ville.
// Le compte est créé dès la première étape : un nom déjà pris se voit tout de suite, et une page rechargée ne fait rien perdre.
import * as T from 'three';
import {CORPS,COIFFES,LUNETTES,PSEUDO,SACS,TEINTES,hasard,nettoyer} from './apparence.mjs';
import {creerCorps} from './corps.mjs';
const $=i=>document.getElementById(i),actifs=JSON.parse($('actifs').textContent),url=new URLSearchParams(location.search),attente=ms=>new Promise(f=>setTimeout(f,ms));
const api=async(m,c,b)=>{let r;try{r=await fetch('/api/'+c,{method:m,headers:b?{'content-type':'application/json'}:{},body:b?JSON.stringify(b):undefined})}catch{throw Error('Pas de connexion au serveur. Vérifie ton réseau et réessaie.')}const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.erreur||'Le serveur ne répond pas.'),{statut:r.status});return j};
let moi=null,cfg=null,nouveau=!!url.get('invitation')||!localStorage.getItem('morges.connu');
try{moi=await api('GET','moi')}catch(e){if(e.statut!==401)$('erreur').textContent=e.message}
if(moi&&!moi.aFaire&&!url.has('perso'))location.replace('/jeu');
else if(moi)creation();
else{$('entree').hidden=false;onglet(nouveau)}
function onglet(n){nouveau=n;$('o-nouveau').setAttribute('aria-selected',n);$('o-retour').setAttribute('aria-selected',!n);$('l-invitation').hidden=!n||!!url.get('invitation');$('compte').mdp.autocomplete=n?'new-password':'current-password';$('valider').textContent=n?'Créer mon compte':'Entrer dans Morges';$('note').textContent=n?'Note ton mot de passe : il n’y a pas d’e-mail pour le récupérer. Les autres joueurs voient ton nom et ton personnage.':'Mot de passe oublié ? Demande à la personne qui t’a invité.'}
$('o-nouveau').onclick=()=>{$('erreur').textContent='';onglet(true)};$('o-retour').onclick=()=>{$('erreur').textContent='';onglet(false)};
$('voir').onclick=()=>{const c=$('compte').mdp,v=c.type==='password';c.type=v?'text':'password';$('voir').textContent=v?'Cacher':'Voir';$('voir').setAttribute('aria-pressed',v)};
$('compte').onsubmit=async e=>{e.preventDefault();const f=$('compte'),dit=(t,c)=>{$('erreur').textContent=t;c?.focus()},d={pseudo:f.pseudo.value.trim(),mdp:f.mdp.value,invitation:url.get('invitation')||f.invitation.value.trim()};
 if(!PSEUDO.test(d.pseudo))return dit('Ton nom : 2 à 20 lettres ou chiffres.',f.pseudo);if(d.mdp.length<8)return dit('Mot de passe : 8 caractères au minimum.',f.mdp);if(nouveau&&!d.invitation)return dit('Il faut un code d’invitation.',f.invitation);
 dit('');$('valider').disabled=true;
 try{await api('POST',nouveau?'inscription':'connexion',d);localStorage.setItem('morges.connu','1');moi=await api('GET','moi');if(!moi.aFaire)return location.replace('/jeu');$('entree').hidden=true;creation()}
 catch(x){$('valider').disabled=false;if(x.statut===403&&nouveau)$('l-invitation').hidden=false;dit(x.message,x.statut===409?f.pseudo:null)}};
// ---- Création
function creation(){
 cfg=moi.aFaire?nettoyer({corps:Object.keys(CORPS)[Math.random()*10|0]}):nettoyer(moi.perso);
 $('creation').hidden=false;$('titre').textContent=moi.aFaire?moi.pseudo+', choisis ton personnage':'Ton personnage';$('entrer').textContent=moi.aFaire?'Arriver à la gare de Morges':'Garder ce personnage';
 $('sortir').onclick=async()=>{if(!moi.aFaire)return location.href='/jeu';try{await api('POST','deconnexion',{})}catch{}location.href='/'};$('sortir').textContent=moi.aFaire?'Changer de compte':'Retour au jeu';
 const scene=$('scene'),portrait=$('portrait'),etat=$('etat');
 let rendu=null,corps=null,tour=0,angle=.35,prise=null,pres=0,vise=0,marche=0,pretes=false,essais=0;
 // La ville se charge pendant que le joueur choisit : gardée par le navigateur, jamais en mémoire ici.
 const precharger=async()=>{if(pretes)return;pretes=true;await attente(1500);for(const f of actifs.precharger)try{const r=await fetch(f,{priority:'low'});await r.body.pipeTo(new WritableStream())}catch{}};
 // Le portrait dessiné d'avance reste visible tant que la 3D n'a rien montré, ou si elle s'arrête.
 function secours(texte){scene.classList.remove('vivant');etat.textContent=texte;$('retenter').hidden=!texte}
 function demarrer(){
  arreter();const toile=document.createElement('canvas');toile.setAttribute('aria-hidden','true');let gl;
  try{gl=new T.WebGLRenderer({canvas:toile,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){console.warn(e);return secours('La 3D ne démarre pas dans ce navigateur. Choisis ton personnage ici, puis ferme les autres onglets ou redémarre l’ordinateur avant de jouer.')}
  scene.prepend(toile);gl.setPixelRatio(Math.min(devicePixelRatio,1.5));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  const monde=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,40);monde.add(new T.HemisphereLight('#fff6ea','#5b6b78',2.1));
  const l=new T.DirectionalLight('#fff1dc',2.6);l.position.set(-2.2,3.6,-3.4);l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-1.4,right:1.4,top:2.4,bottom:-1});monde.add(l);const l2=new T.DirectionalLight('#9ec7e6',1.1);l2.position.set(3,2,2);monde.add(l2);
  const sol=new T.Mesh(new T.CylinderGeometry(.62,.67,.07,48),new T.MeshStandardMaterial({color:'#8d8378',roughness:.95}));sol.position.y=-.035;sol.receiveShadow=true;monde.add(sol);
  const r=rendu={gl,monde,toile,vivant:true};let avant=performance.now();
  toile.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!r.vivant)return;arreter();if(essais++<1)setTimeout(demarrer,1200);else secours('L’affichage 3D s’est arrêté. Ferme des onglets ou des programmes, puis réessaie.')});
  function image(t){if(!r.vivant)return;requestAnimationFrame(image);const dt=Math.min(.1,(t-avant)/1000);avant=t;const w=toile.clientWidth,h=toile.clientHeight,k=gl.getPixelRatio();if(!w||!h)return;
   if(toile.width!==Math.floor(w*k)||toile.height!==Math.floor(h*k)){gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
   pres+=(vise-pres)*(1-Math.exp(-dt*7));const H=cfg.taille,d=(5.2-3.75*pres)*Math.max(1,.5/cam.aspect),y=H*.43+(H*.9-H*.43)*pres;cam.position.set(0,y+.12*(1-pres),-d);cam.lookAt(0,y,0);
   if(corps){marche=Math.max(0,marche-dt);corps.g.rotation.y=angle;corps.animer(dt,marche>0?1.35:0)}gl.render(monde,cam);
   if(corps&&!scene.classList.contains('vivant')&&!gl.getContext().isContextLost()){scene.classList.add('vivant');etat.textContent='';$('retenter').hidden=true;precharger()}}
  requestAnimationFrame(image);refaire()
 }
 function arreter(){if(!rendu)return;const r=rendu;rendu=null;r.vivant=false;tour++;corps?.liberer();corps=null;scene.classList.remove('vivant');r.gl.dispose();r.gl.forceContextLoss();r.toile.remove()}
 async function refaire(){cfg=nettoyer(cfg);marquer();portrait.src=actifs.portraits[cfg.corps];if(!rendu)return;const n=++tour,r=rendu;try{const c=await creerCorps(cfg,actifs);if(n!==tour||r!==rendu)return c.liberer();corps?.liberer();corps=c;r.monde.add(c.g)}catch(e){console.error(e);if(n===tour)secours('Ce personnage n’a pas pu être chargé en 3D. Vérifie ta connexion, puis réessaie.')}}
 $('retenter').onclick=()=>{essais=0;etat.textContent='Chargement…';demarrer()};
 scene.onpointerdown=e=>{if(e.target.closest('button'))return;prise=e.clientX;scene.setPointerCapture(e.pointerId)};scene.onpointermove=e=>{if(prise!==null){angle+=(e.clientX-prise)*.011;prise=e.clientX}};scene.onpointerup=scene.onpointercancel=()=>prise=null;
 const cadrer=v=>{vise=v;$('visage').textContent=v?'Voir en entier':'Voir le visage'};
 $('visage').onclick=()=>cadrer(vise?0:1);$('hasard').onclick=()=>{cfg=hasard();refaire()};
 // ---- Réglages, un onglet à la fois
 const choix=$('choix'),barre=$('rubriques'),B=[],pages={};
 for(const [k,n] of [['corps','Silhouette'],['tete','Visage'],['habits','Habits'],['plus','Accessoires'],['mesure','Taille']]){
  const b=document.createElement('button'),p=document.createElement('div');b.type='button';b.id='r-'+k;b.textContent=n;b.setAttribute('role','tab');p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);p.className='page';barre.append(b);choix.append(p);pages[k]=[b,p];b.onclick=()=>ouvrir(k)}
 function ouvrir(k){for(const [n,[b,p]] of Object.entries(pages)){b.setAttribute('aria-selected',String(n===k));p.hidden=n!==k}choix.scrollTop=0;pages[k][0].scrollIntoView({block:'nearest',inline:'nearest'});cadrer(k==='tete'?1:0)}
 const bloc=(p,t)=>{const s=document.createElement('section'),h=document.createElement('h3');h.textContent=t;s.append(h);pages[p][1].append(s);return s};
 const bouton=(p,k,v,nom)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',nom);b.title=nom;b.onclick=()=>{cfg={...cfg,[k]:v};refaire()};p.append(b);B.push([b,k,v]);return b};
 const grille=(s,c)=>{const d=document.createElement('div');d.className=c;s.append(d);return d};
 const gc=grille(pages.corps[1],'corps');for(const [k,n] of Object.entries(CORPS)){const b=bouton(gc,'corps',k,n),i=new Image(),t=document.createElement('span');i.alt='';i.src=actifs.portraits[k];i.draggable=false;t.textContent=n;b.append(i,t)}
 const teintes=(p,t,k,L)=>{const s=bloc(p,t),g=grille(s,'teintes');for(const c of L){const b=bouton(g,k,c,c?t+' '+c:t+' d’origine');if(c)b.style.background=c;else{b.className='origine';b.textContent='D’origine'}}return s};
 const puces=(p,t,k,D)=>{const s=bloc(p,t),g=grille(s,'puces');for(const [v,n] of Object.entries(D))bouton(g,k,v,n).textContent=n;return s};
 teintes('tete','Peau','peau',TEINTES.peau);teintes('tete','Cheveux et barbe','cheveux',TEINTES.cheveux);puces('tete','Lunettes','lunettes',LUNETTES);
 teintes('habits','Haut','haut',TEINTES.haut);teintes('habits','Bas','bas',TEINTES.bas);teintes('habits','Chaussures','chaussures',TEINTES.chaussures);
 const sc=puces('plus','Couvre-chef','coiffe',COIFFES),ss=puces('plus','Sac','sac',SACS),st=teintes('plus','Couleur du couvre-chef et du sac','couleurCoiffe',TEINTES.haut.slice(1)),sr=document.createElement('p');sr.className='doux';pages.plus[1].append(sr);
 const jauges=[];for(const [k,t,a,b,p,f] of [['taille','Taille',1.5,2.02,.01,v=>v.toFixed(2).replace('.',' m ')],['carrure','Carrure',.86,1.24,.01,v=>v<.95?'Mince':v<1.06?'Moyenne':v<1.15?'Forte':'Très forte']]){const s=bloc('mesure',t);s.firstChild.className='jauge';const n=document.createElement('span'),i=document.createElement('input');s.firstChild.append(n);Object.assign(i,{type:'range',min:a,max:b,step:p});i.setAttribute('aria-label',t);let m;i.oninput=()=>{cfg={...cfg,[k]:+i.value};n.textContent=f(+i.value);clearTimeout(m);m=setTimeout(refaire,140)};s.append(i);jauges.push(()=>{i.value=cfg[k];n.textContent=f(cfg[k])})}
 function marquer(){for(const [b,k,v] of B)b.setAttribute('aria-pressed',String(cfg[k]===v));for(const j of jauges)j();sc.hidden=['papi','mamie'].includes(cfg.corps);ss.hidden=cfg.corps==='rocker';st.hidden=(cfg.coiffe==='aucun'||sc.hidden)&&(cfg.sac==='aucun'||ss.hidden);sr.textContent=sc.hidden?CORPS[cfg.corps]+' : pas de couvre-chef possible avec cette coiffure.':ss.hidden?'Ce personnage porte déjà sa guitare dans le dos.':''}
 ouvrir('corps');refaire();demarrer();
 // Même sans 3D, la ville finit par se précharger.
 setTimeout(precharger,9000);
 $('reglages').onsubmit=async e=>{e.preventDefault();$('entrer').disabled=true;$('erreur2').textContent='';try{await api('PUT','perso',cfg);$('entrer').textContent='Entrée dans la ville…';arreter();location.href='/jeu'}catch(x){$('entrer').disabled=false;$('erreur2').textContent=x.statut===401?'Ta connexion a expiré : recharge la page.':x.message}};
}
