// Morges en ligne : les autres joueurs, la discussion, le téléphone entre joueurs et les propositions.
// Sans la page du serveur (EN absent), rien de ce module ne s'exécute : le jeu hors ligne reste identique.
const joueurs=new Map();let ligne=null;
// Personnage choisi par le joueur, à la place de l'habitant par défaut.
function habitantEnLigne(){
 const b=EN.corps,g=pivot(scene);g.add(b.g);shadow(g,1.23,.81);let t=0;
 return {g,pose(x,z,a){g.position.set(x,playerLevel,z);g.rotation.y=-a;b.animer(clamp(elapsed-t,0,.1),speed);t=elapsed}}
}
const joueurProche=()=>{if(!ligne||car)return null;let p=null,d=3.4;for(const j of joueurs.values())if(j.vu&&j.auto<0&&abs(j.y-playerLevel)<1.9){const e=hypot(j.x-X,j.z-Z);if(e<d){d=e;p=j}}return p};
function pointsJoueurs(c,s){for(const j of joueurs.values())if(j.vu){circle(c,j.x,j.z,10/s,'#fff');circle(c,j.x,j.z,7.6/s,'#1e9e6a')}}
function telEnLigne(nom,o){return ligne?ligne.tel(nom,o):false}
function entreeEnLigne(neuf){
 const net=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const api=async(m,c,b)=>{const r=await fetch('/api/'+c,{method:m,headers:b===undefined?{}:{'content-type':'application/json'},body:b===undefined?undefined:JSON.stringify(b)});const j=await r.json().catch(()=>({}));if(r.status===401){location.replace('/');throw Error('session')}if(!r.ok)throw Error(j.erreur||'Le serveur ne répond pas.');return j};
 if(neuf){const [x,z,a,p]=visits[0];X=x+(EN.id*37%5-2)*.8;Z=z+(EN.id*53%5-2)*.8;if(obstacle(X,Z,.4)){X=x;Z=z}bearing=heading=a;pitch=p;playerLevel=level(X,Z)}
 // ---- Interface
 const css=document.createElement('style');css.textContent=`#gens{position:fixed;left:24px;top:98px;height:36px;font-size:13px;padding:0 13px;z-index:5}#gens i{width:9px;height:9px;border-radius:50%;background:#3ddc8e;display:block}#gens.non i{background:#e2574c}
 #causerie{position:fixed;left:226px;bottom:96px;width:min(370px,calc(50vw - 150px));z-index:6;display:grid;gap:4px;pointer-events:none;font-size:14px}#causerie p{margin:0;color:#fff;background:#0c1a27c9;border-radius:9px;padding:6px 10px;line-height:1.35;overflow-wrap:anywhere;transition:opacity .6s}#causerie b{color:#ffe37a}#causerie input{pointer-events:auto;user-select:text;font:600 15px 'Segoe UI',sans-serif;border:2px solid #ffe360;border-radius:10px;background:#0f1f2ef5;color:#fff;padding:9px 12px;outline:none}
 #bonjour{position:fixed;left:calc(50% + 90px);bottom:150px;z-index:7}
 #liaison{position:fixed;inset:0;z-index:31;display:grid;place-items:center;background:#0a1624cc;backdrop-filter:blur(8px);padding:14px;touch-action:pan-y}#liaison>div{width:min(520px,95vw);max-height:90vh;overflow:auto;padding:24px;background:#12222f;border:1px solid #ffffff30;border-radius:18px}#liaison h2{margin:0 0 4px}#liaison p{margin:6px 0 14px}#liaison button{height:42px}#liaison .or{background:#ffe360;color:#13212e}#liaison .l{display:flex;gap:9px;flex-wrap:wrap;margin-top:12px}#liaison ul{list-style:none;margin:12px 0;padding:0;display:grid;gap:8px}#liaison li{display:flex;gap:8px;align-items:center;background:#ffffff12;border-radius:12px;padding:9px 12px}#liaison li span{flex:1;min-width:0;overflow-wrap:anywhere}#liaison li small{display:block;text-transform:none;letter-spacing:0;font-size:12px}#liaison textarea,#liaison select{width:100%;font:500 15px 'Segoe UI',sans-serif;user-select:text;color:#13212e;background:#f4f7fa;border:0;border-radius:11px;padding:11px;margin:5px 0 11px}#liaison img{width:100%;max-height:27vh;object-fit:cover;border-radius:11px;display:block}#liaison label{font-size:14px;color:#cfe0ec}#liaison .er{color:#ffb4a8}
 @media(max-width:1000px){#causerie{left:160px}}@media(max-width:740px){#bonjour{left:50%;transform:translateX(-50%);bottom:42%}#gens{left:10px;top:70px;height:31px}#causerie{left:14px;bottom:215px;width:70vw}}`;document.head.append(css);
 const el=(b,h,id)=>{const e=document.createElement(b);e.innerHTML=h;if(id)e.id=id;if(b==='button')e.type='button';document.body.append(e);return e};
 const gens=el('button','<i></i><span></span>','gens'),causerie=el('div','','causerie'),bonjour=el('button','<kbd>V</kbd><span></span>','bonjour'),couche=el('section','<div></div>','liaison'),carte=couche.firstChild;bonjour.hidden=couche.hidden=true;gens.title='Qui est en ligne';
 const champ=document.createElement('input');champ.maxLength=160;champ.placeholder='Parler aux gens autour de toi…';champ.hidden=true;champ.setAttribute('aria-label','Parler');causerie.append(champ);
 const compter=()=>{gens.classList.toggle('non',!ouvert);gens.lastChild.textContent=ouvert?(joueurs.size?joueurs.size+1+' joueurs en ligne':'Tu es seul en ligne'):'Reconnexion…'};
 function noter(h,d=14){const p=document.createElement('p');p.innerHTML=h;causerie.insertBefore(p,champ);while(causerie.children.length>8)causerie.firstChild.remove();setTimeout(()=>{p.style.opacity=0;setTimeout(()=>p.remove(),650)},d*1000)}
 const fermer=()=>{couche.hidden=true;carte.innerHTML='';overlay('')},ouvrirCarte=h=>{if(document.pointerLockElement)vue.lache=true;overlay('pause');$('menu').hidden=true;carte.innerHTML=h;couche.hidden=false;for(const b of carte.querySelectorAll('[data-fermer]'))b.onclick=fermer};
 couche.onclick=e=>{if(e.target===couche)fermer()};
 // ---- Étiquettes au-dessus des têtes
 const bulle=(t,fond,encre,l,h=30)=>{const c=canvas(8),x=c.getContext('2d'),f='700 '+h+'px "Segoe UI",sans-serif';x.font=f;const mots=t.replace(/ (?=[?!:;»])/g,'\u00a0').split(' '),L=[''];for(const m of mots){const k=L.at(-1)+(L.at(-1)?' ':'')+m;if(x.measureText(k).width>l&&L.at(-1))L.push(m);else L[L.length-1]=k}while(L.length>4)L.pop();
  const w=Math.ceil(Math.max(...L.map(q=>min(l*1.3,x.measureText(q).width))))+30,H=L.length*h*1.24+18;c.width=w;c.height=H;x.font=f;x.textAlign='center';x.textBaseline='middle';x.fillStyle=fond;x.beginPath();x.roundRect(1,1,w-2,H-2,14);x.fill();x.fillStyle=encre;L.forEach((q,i)=>x.fillText(q,w/2,9+h*1.24*(i+.52),w-20));
  const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:m,transparent:true,depthWrite:false,sizeAttenuation:false,fog:false}));s.scale.set(w*.00072,H*.00072,1);s.center.set(.5,0);s.renderOrder=9;return s};
 const jeter=s=>{if(s){s.removeFromParent();s.material.map.dispose();s.material.dispose()}};
 async function habiller(j){const p=JSON.stringify(j.perso);try{const b=await creerCorps(j.perso,EN.actifs);if(joueurs.get(j.id)!==j||JSON.stringify(j.perso)!==p)return b.liberer();if(j.corps)j.corps.liberer();j.corps=b;b.g.traverse(o=>{if(o.isMesh)o.castShadow=true});j.g.add(b.g);j.nom.position.y=b.taille+.17}catch(e){console.error(e)}}
 function arriver(o){partir(o.id);const g=pivot(scene),j={...o,g,corps:null,vu:false,x:0,y:0,z:0,a:0,v:0,auto:-1,file:[],nom:bulle(o.pseudo,'#0e1c29cc','#fff',400),mot:null,fin:0};g.visible=false;shadow(g,1.23,.81);j.nom.position.y=1.95;g.add(j.nom);joueurs.set(o.id,j);if(o.p)placer(j,o.p,true);habiller(j);compter()}
 function partir(id){const j=joueurs.get(id);if(!j)return;joueurs.delete(id);liberer(j);j.corps?.liberer();jeter(j.nom);jeter(j.mot);j.g.removeFromParent();compter()}
 const liberer=j=>{const p=parked[j.auto];if(p&&p.pris===j.id)delete p.pris;j.auto=-1};
 function placer(j,[x,y,z,a,v,c],net=false){
  if(net||j.vu&&hypot(x-j.x,z-j.z)>25){j.file=[];Object.assign(j,{x,y,z,a,v})}
  j.vu=true;j.file.push({t:performance.now(),x,y,z,a,v});if(j.file.length>8)j.file.shift();
  if(c!==j.auto){liberer(j);const p=parked[c];if(p){if(car===p&&c>=0)return;j.auto=c;p.pris=j.id;p.hidden=false}}
 }
 // ---- Liaison
 let ws=null,ouvert=false,essai=0,dernier='',envoi=0,redit=0,fini=false;
 const dire=o=>{if(ouvert&&ws.readyState===1)ws.send(JSON.stringify(o))};
 function relier(){
  ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/ws');
  ws.onopen=()=>{ouvert=true;essai=0;dernier='';compter()};
  ws.onclose=e=>{ouvert=false;for(const id of [...joueurs.keys()])partir(id);compter();if(e.code===4003)location.replace('/');if(e.code===4001||fini)return;setTimeout(relier,min(15000,1200*2**essai++))};
  ws.onmessage=e=>{const m=JSON.parse(e.data);
   if(m.t==='b'){for(const [id,...p] of m.l)if(id!==EN.id){const j=joueurs.get(id);if(j)placer(j,p,!j.vu)}}
   else if(m.t==='etat'){for(const [i,[x,z,a]] of m.autos)if(parked[i]&&parked[i]!==car){Object.assign(parked[i],{x,z,a});parked[i].hidden=false}m.joueurs.forEach(arriver);for(const j of joueurs.values())if(j.p&&j.p[5]>=0&&car===parked[j.p[5]]){car=null;speed=0;X+=2;tell(j.pseudo+' conduit déjà cette voiture')}}
   else if(m.t==='arrive'){arriver(m.j);noter('<b>'+net(m.j.pseudo)+'</b> vient d’arriver à Morges')}
   else if(m.t==='part'){const j=joueurs.get(m.id);if(j)noter('<b>'+net(j.pseudo)+'</b> est parti');partir(m.id)}
   else if(m.t==='perso'){const j=joueurs.get(m.id);if(j){j.perso=m.perso;habiller(j)}}
   else if(m.t==='dit'){noter('<b>'+net(m.pseudo)+'</b> '+net(m.texte),20);const j=joueurs.get(m.id);if(j){jeter(j.mot);j.mot=bulle(m.texte,'#fffffff0','#14222e',430,28);j.mot.position.y=(j.corps?.taille||1.8)+.42;j.g.add(j.mot);j.fin=performance.now()+4500+m.texte.length*60}}
   else if(m.t==='sms'){nonLus++;pastille();noter('📱 <b>'+net(m.de)+'</b> '+net(m.texte),20);rafraichirFil?.(m.numero)}
   else if(m.t==='info')noter(net(m.texte));
   else if(m.t==='ailleurs'){fini=true;ouvrirCarte('<h2>Connecté ailleurs</h2><p>Ton personnage vient d’entrer depuis un autre onglet ou un autre appareil.</p><div class="l"><button class="or" id="reprendre">Reprendre ici</button></div>');$('reprendre').onclick=()=>location.reload()}
  }
 }
 // ---- Boucle : position envoyée huit fois par seconde, autres joueurs lissés avec 0,16 s de retard.
 function pas(){
  const t=performance.now();
  if(t-envoi>125){envoi=t;const r=v=>Math.round(v*100)/100,p=[r(X),r(playerLevel),r(Z),r(heading),r(mode?0:speed),car?car.index:-1],k=p.join();if((k!==dernier||t-redit>3000)&&ouvert){dernier=k;redit=t;dire({t:'p',p})}}
  if(mode)return;
  const q=t-160;
  for(const j of joueurs.values()){if(!j.vu)continue;
   const f=j.file;let a=f[0],b=f.at(-1);for(let i=1;i<f.length;i++)if(f[i].t>=q){a=f[i-1];b=f[i];break}else a=f[i];
   if(a&&b){const k=b===a?1:clamp((q-a.t)/max(1,b.t-a.t),0,1);j.x=a.x+(b.x-a.x)*k;j.y=a.y+(b.y-a.y)*k;j.z=a.z+(b.z-a.z)*k;j.a=steer(a.a,b.a,k);j.v=t-f.at(-1).t>400?0:b.v}
   const d=hypot(j.x-X,j.z-Z),enAuto=j.auto>=0;if(enAuto)Object.assign(parked[j.auto],{x:j.x,z:j.z,a:j.a});
   j.g.visible=d<(eco?90:170);if(!j.g.visible)continue;
   j.g.position.set(j.x,j.y,j.z);j.g.rotation.y=-j.a;if(j.corps){j.corps.g.visible=!enAuto;if(!enAuto)j.corps.animer(j.dt?min(.1,(t-j.dt)/1000):.016,j.v)}j.dt=t;
   j.nom.visible=d<75;if(j.mot&&t>j.fin){jeter(j.mot);j.mot=null}
  }
  const p=joueurProche();bonjour.hidden=!p||!champ.hidden;if(p)bonjour.lastChild.textContent='Parler à '+p.pseudo
 }
 setInterval(()=>{if(mode||document.hidden)pas()},250);
 // ---- Sauvegarde du compte
 let garde=0;const garder=async k=>{const l=[...EN.sales];if(!l.length)return;EN.sales.clear();const b={};for(const c of l)b[c]=EN.sauvegarde[c];const s=JSON.stringify(b);try{const r=await fetch('/api/sauvegarde',{method:'POST',headers:{'content-type':'application/json'},body:s,keepalive:k&&s.length<6e4});if(!r.ok)throw 0}catch{for(const c of l)EN.sales.add(c)}};
 setInterval(()=>garder(false),12000);addEventListener('pagehide',()=>{save();garder(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden){save();garder(true)}});
 // ---- Parler, saluer, proposer
 champ.enterKeyHint='send';const parler=o=>{champ.hidden=!o;document.body.classList.toggle('ecrit',o);keys.clear();if(o)champ.focus();else{champ.value='';champ.blur()}};
 function rencontrer(j){ouvrirCarte('<h2>'+net(j.pseudo)+'</h2><p>Numéro de téléphone : '+j.numero+'</p><div class="l"><button class="or" id="n1">Enregistrer le contact</button><button id="n2">Lui écrire</button><button data-fermer>Fermer</button></div><p class="er" id="n3"></p>');
  $('n1').onclick=async()=>{try{await api('POST','contacts',{numero:j.numero});fermer();tell(j.pseudo+' est dans tes contacts')}catch(e){$('n3').textContent=e.message}};$('n2').onclick=()=>{fermer();window.morgesTelephone('fil',j.numero,j.pseudo)}}
 function quiEstLa(){const L=[...joueurs.values()];ouvrirCarte('<h2>En ligne</h2><p>'+(L.length?'Fais-toi guider jusqu’à un joueur ou rejoins-le tout de suite.':'Personne d’autre pour l’instant. Envoie le lien à un ami.')+'</p><ul>'+L.map(j=>'<li><span>'+net(j.pseudo)+'<small>'+(j.vu?'à '+Math.round(hypot(j.x-X,j.z-Z))+' m':'entre dans la ville')+'</small></span>'+(j.vu?'<button data-gps="'+j.id+'">GPS</button><button data-voir="'+j.id+'">Rejoindre</button>':'')+'</li>').join('')+'</ul><button data-fermer>Fermer</button>');
  for(const b of carte.querySelectorAll('[data-gps]'))b.onclick=()=>{const j=joueurs.get(+b.dataset.gps);fermer();if(j){mission=false;navigate([j.pseudo,j.x,j.z]);tell('GPS  ·  '+j.pseudo)}};
  for(const b of carte.querySelectorAll('[data-voir]'))b.onclick=()=>{const j=joueurs.get(+b.dataset.voir);if(car){fermer();return tell('Descends de voiture pour rejoindre quelqu’un')}fermer();if(!j)return;for(const r of [1.8,2.6,3.6,.01])for(let k=0;k<8;k++){const x=j.x+cos(k*pi/4)*r,z=j.z+sin(k*pi/4)*r;if(!obstacle(x,z,.4,0,j.y)&&abs(level(x,z,j.y)-j.y)<.4||r<.1){X=x;Z=z;playerLevel=level(x,z,j.y);speed=0;heading=bearing=Math.atan2(j.x-x,z-j.z)||0;tell('Tu as rejoint '+j.pseudo);save();return}}}}
 async function proposer(){let image='';try{hero.g.visible=!car;gl.render(scene,camera);const c=document.createElement('canvas');c.width=1100;c.height=Math.round(1100*gl.domElement.height/gl.domElement.width);c.getContext('2d').drawImage(gl.domElement,0,0,c.width,c.height);image=c.toDataURL('image/jpeg',.74)}catch{}
  const lieu={x:X,z:Z,rue:roadName};ouvrirCarte('<h2>Proposer une amélioration</h2><p>Ta position et cette image partent avec ton texte. Rien ne change dans le jeu avant d’être accepté.</p>'+(image?'<img alt="Vue actuelle" src="'+image+'">':'')+'<select id="q1" aria-label="Sujet" style="margin-top:12px"><option value="bâtiment">Un bâtiment ne ressemble pas au vrai</option><option value="commerce">Un commerce est faux ou manque</option><option value="bug">Quelque chose ne marche pas</option><option value="idée">Une idée</option><option value="autre">Autre</option></select><textarea id="q2" rows="4" maxlength="2000" placeholder="Explique ce qu’il faut changer ici."></textarea><label><input type="checkbox" id="q3" checked> Joindre l’image</label><p class="er" id="q4"></p><div class="l"><button class="or" id="q5">Envoyer</button><button data-fermer>Annuler</button></div>'+(EN.depot?'<p>Tu codes ? <a target="_blank" rel="noopener" href="'+net(EN.depot)+'">Propose ta version sur GitHub</a>.</p>':'')+'<ul id="q6"></ul>');
  $('q5').onclick=async()=>{$('q5').disabled=true;try{await api('POST','propositions',{genre:$('q1').value,texte:$('q2').value,image:$('q3').checked?image:'',...lieu});fermer();tell('Merci ! Ta proposition est envoyée')}catch(e){$('q4').textContent=e.message;$('q5').disabled=false}};
  try{const L=await api('GET','propositions');if($('q6'))$('q6').innerHTML=L.slice(0,8).map(p=>'<li><span>'+net(p.texte.slice(0,90))+'<small>'+net(p.etat)+(p.reponse?' · '+net(p.reponse):'')+'</small></span></li>').join('')}catch{}}
 gens.onclick=quiEstLa;bonjour.onclick=()=>{const p=joueurProche();if(p)rencontrer(p)};
 EN.touche=e=>{
  const dansTexte=/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName),k=e.key.toLowerCase();
  if(e.target===champ){e.stopImmediatePropagation();if(k==='enter'){const t=champ.value.trim();if(t)dire({t:'dit',texte:t});parler(false)}else if(k==='escape')parler(false);return}
  if(!couche.hidden){if(k==='escape')fermer();if(!dansTexte&&k!=='tab'&&k!=='enter'&&k!==' ')e.preventDefault();e.stopImmediatePropagation();return}
  if(mode||dansTexte||e.repeat||e.ctrlKey||e.altKey||e.metaKey||laserGame.running())return;
  if(k==='enter'){e.preventDefault();e.stopImmediatePropagation();parler(true)}
  else if(k==='o'){e.preventDefault();e.stopImmediatePropagation();proposer()}
  else if(k==='j'){e.preventDefault();e.stopImmediatePropagation();quiEstLa()}
  else if(k==='v'){const p=joueurProche();if(p){e.preventDefault();e.stopImmediatePropagation();rencontrer(p)}}
 };
 // ---- Menu pause
 {const bouton=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;$('play').after(b);return b};
  if(EN.admin)bouton('Administration',()=>open('/admin','_blank','noopener'));
  bouton('Se déconnecter',async()=>{save();await garder(false);fini=true;try{await api('POST','deconnexion',{})}catch{}location.replace('/')});
  bouton('Changer de personnage',async()=>{save();await garder(false);fini=true;location.href='/?perso'});
  bouton('Joueurs en ligne'+(TACTILE?'':' · J'),()=>{overlay('');quiEstLa()});bouton('Proposer une amélioration'+(TACTILE?'':' · O'),()=>{overlay('');proposer()});
  const p=document.createElement('p');p.textContent=(TACTILE?'La bulle pour parler aux joueurs proches, le téléphone pour leur écrire.':'Entrée pour parler aux joueurs proches, T pour leur écrire.')+' Ta partie est gardée sur ton compte.';$('play').before(p);$('reset').textContent='Repartir du port'}
 // ---- Téléphone : vrais contacts, vrais messages
 let nonLus=0,rafraichirFil=null;const pastille=()=>{const b=$('pocket-toggle');if(!b)return;let i=b.querySelector('i');if(!i){i=document.createElement('i');i.style.cssText='position:absolute;right:-5px;top:-5px;min-width:19px;height:19px;border-radius:10px;background:#e2473c;color:#fff;font:800 12px/19px "Segoe UI",sans-serif;padding:0 5px';b.append(i)}i.hidden=!nonLus;i.textContent=nonLus};
 async function lister(o,titre){
  rafraichirFil=null;o.node(o.header(titre)+'<div class="pempty">Chargement…</div>');let L;try{L=await api('GET','contacts')}catch(e){return o.node(o.header(titre)+'<div class="pempty">'+net(e.message)+'</div>')}
  if(o.ecran()!==titre)return;nonLus=L.reduce((s,c)=>s+c.nonlus,0);pastille();const contacts=titre!=='Messages';
  o.node(o.header(titre)+'<p class="phmuted">Ton numéro : <b>'+EN.numero+'</b></p>'+(contacts?'<form class="phrow" id="ajout"><input class="phinput" inputmode="numeric" maxlength="7" placeholder="Numéro d’un joueur" aria-label="Numéro d’un joueur"><button class="pprimary">Ajouter</button></form><p class="phmuted" id="ajoutmsg"></p>':'')+(L.length?L.map(c=>'<div class="pitem"><div class="pflex"><button class="phshot" data-fil="'+c.numero+'" style="flex:1;padding:0;background:none;border:0;text-align:left"><b>'+(c.enLigne?'🟢 ':'')+net(c.pseudo)+'</b>'+(c.nonlus?' <b style="color:#d23b2f">('+c.nonlus+')</b>':'')+'<br><small>'+net(contacts?c.numero+(c.enregistre?'':' · pas enregistré'):c.dernier.slice(0,46)||'Aucun message')+'</small></button>'+(contacts?'<button class="phoneback" data-'+(c.enregistre?'retirer':'garder')+'="'+c.numero+'">'+(c.enregistre?'×':'Garder')+'</button>':'')+'</div></div>').join(''):'<div class="pempty">Aucun contact pour l’instant.<br>Approche-toi d’un joueur et appuie sur V, ou tape son numéro.</div>'));
  for(const b of o.body.querySelectorAll('[data-fil]'))b.onclick=()=>fil(o,b.dataset.fil,L.find(c=>c.numero===b.dataset.fil).pseudo);
  for(const b of o.body.querySelectorAll('[data-retirer]'))b.onclick=async()=>{await api('DELETE','contacts',{numero:b.dataset.retirer});lister(o,titre)};
  for(const b of o.body.querySelectorAll('[data-garder]'))b.onclick=async()=>{await api('POST','contacts',{numero:b.dataset.garder});lister(o,titre)};
  const f=o.body.querySelector('#ajout');if(f)f.onsubmit=async e=>{e.preventDefault();try{await api('POST','contacts',{numero:f.querySelector('input').value.trim()});lister(o,titre)}catch(x){o.body.querySelector('#ajoutmsg').textContent=x.message}}
 }
 async function fil(o,num,nom){
  o.ecran('fil'+num);const peindre=async()=>{let L;try{L=await api('GET','messages?avec='+encodeURIComponent(num))}catch(e){L=[]}if(o.ecran()!=='fil'+num)return;const avant=o.body.querySelector('#filform input')?.value||'';
   o.node(o.header(net(nom))+(L.length?L.map(m=>'<div class="phmsg '+(m.moi?'me':'')+'" title="'+new Date(m.cree).toLocaleString('fr-CH')+'">'+net(m.texte)+'</div>').join(''):'<p class="phmuted">Écris le premier message.</p>')+'<form id="filform" class="phrow" style="margin-top:15px"><input class="phinput" maxlength="400" placeholder="Message" aria-label="Message"><button class="pprimary">Envoyer</button></form><p class="phmuted" id="filmsg"></p>');
   const f=o.body.querySelector('#filform'),i=f.querySelector('input');i.value=avant;i.focus();o.body.scrollTop=1e6;f.onsubmit=async e=>{e.preventDefault();const t=i.value.trim();if(!t)return;i.value='';try{await api('POST','messages',{a:num,texte:t});peindre()}catch(x){i.value=t;o.body.querySelector('#filmsg').textContent=x.message}}};
  rafraichirFil=n=>{if(n===num&&o.ecran()==='fil'+num){nonLus=max(0,nonLus-1);pastille();peindre()}};await peindre()
 }
 if(TACTILE)champ.onblur=()=>{if(!champ.hidden)parler(false)};
 ligne={joueurs,relier:()=>ouvert,pas,parler:()=>parler(true),proposer,tel(nom,o){if(nom==='Contacts'||nom==='Téléphone'||nom==='Messages'){lister(o,nom);return true}return false},fil};
 api('GET','contacts').then(L=>{nonLus=L.reduce((s,c)=>s+c.nonlus,0);pastille()}).catch(()=>{});
 compter();relier();tell(neuf?'Bienvenue à Morges, '+EN.pseudo:'Bon retour, '+EN.pseudo);if(neuf)setTimeout(()=>noter(TACTILE?'Tu arrives à la gare. Le manche te fait marcher, glisse un doigt pour regarder. La bulle à droite sert à <b>parler</b>, l’ampoule à <b>proposer</b> une amélioration.':'Tu arrives à la gare. <b>Entrée</b> pour parler, <b>V</b> près d’un joueur, <b>J</b> pour voir qui est là, <b>O</b> pour proposer une amélioration.',26),2500)
}
