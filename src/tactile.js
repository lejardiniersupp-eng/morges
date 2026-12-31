// Commandes au doigt : un manche pour le pouce gauche (plus on pousse, plus on va vite), glisser ailleurs pour regarder,
// et des boutons à droite. Actif seulement sur écran tactile sans souris, ou avec ?leger pour essayer sur ordinateur.
const TACTILE=LEGER||matchMedia('(pointer:coarse)').matches;
if(TACTILE){
 document.body.classList.add('tactile');
 const css=document.createElement('style');css.textContent=`
 body.tactile{-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;--bas:env(safe-area-inset-bottom,0px);--dr:env(safe-area-inset-right,0px);--ga:env(safe-area-inset-left,0px)}
 .tactile #pad,.tactile #binding,.tactile kbd{display:none!important}
 .tactile header{left:calc(10px + var(--ga))}.tactile #tools{right:calc(9px + var(--dr))}
 #manche{position:fixed;left:calc(18px + var(--ga));bottom:calc(30px + var(--bas));width:132px;height:132px;border-radius:50%;background:#101f2e8c;border:2px solid #ffffff4d;touch-action:none;z-index:6}
 #manche i{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px;border-radius:50%;background:#ffffffd9;box-shadow:0 3px 12px #0007;pointer-events:none}#manche.vite{border-color:#ffe360}#manche.vite i{background:#ffe360}
 .geste{position:fixed;right:calc(14px + var(--dr));width:54px;height:54px;padding:0;border-radius:50%;z-index:6}.geste svg{width:25px;height:25px}
 #g-parler{bottom:calc(32px + var(--bas))}.tactile #pocket-toggle{right:calc(14px + var(--dr))!important;bottom:calc(96px + var(--bas))!important;width:54px!important;height:54px!important;border-radius:50%!important}#g-idee{bottom:calc(160px + var(--bas))}
 #g-frein{right:calc(80px + var(--dr));bottom:calc(32px + var(--bas));width:68px;height:68px;font-size:14px;color:#ffe360;touch-action:none}
 .tactile #nav{left:auto;right:calc(9px + var(--dr));top:58px;bottom:auto;justify-items:end;gap:5px}.tactile #mini{width:88px;height:88px}.tactile #radar{border-width:3px}.tactile #street{font-size:12px;padding:5px 9px;max-width:46vw}
 .tactile #task{top:108px;left:calc(10px + var(--ga))}
 .tactile #driveHUD{left:calc(10px + var(--ga));right:auto;top:150px;bottom:auto;width:auto;padding:7px 13px;grid-template-columns:auto auto;gap:0 12px}.tactile :is(#dashName,#dashDistance,#dashRev,#dashScale,#dashHint){display:none!important}.tactile #dashSpeed{grid-row:1;grid-column:1}.tactile #dashNumber{font-size:30px}.tactile #dashStrip{grid-row:1;grid-column:2;margin:0}.tactile #driveHUD>div:first-child{display:none}
 .tactile #action{bottom:calc(178px + var(--bas));padding:12px 20px;font-size:15px}.tactile #meeting-panel{bottom:calc(226px + var(--bas))!important;right:calc(12px + var(--dr))!important}
 .tactile #causerie{left:calc(12px + var(--ga));bottom:calc(176px + var(--bas));width:min(330px,calc(100vw - 96px))}.tactile #causerie input{font-size:16px}.tactile #bonjour{left:50%;transform:translateX(-50%);bottom:calc(236px + var(--bas))}
 .tactile :is(#phone,#pocket,#liaison) :is(input,textarea,select){font-size:16px}
 .tactile.ecrit #causerie{top:130px;bottom:auto}.tactile.ecrit :is(#manche,.geste,#pocket-toggle,#action){display:none!important}
 body.clean :is(#manche,.geste){display:none!important}body:has(#veil:not([hidden]),#phone:not([hidden]),#pocket:not([hidden]),#meetings:not([hidden]),#liaison:not([hidden])) :is(#manche,.geste){display:none!important}
 @media(max-height:530px){.tactile #causerie{left:calc(170px + var(--ga));bottom:calc(24px + var(--bas));width:38vw}.tactile #action{bottom:calc(20px + var(--bas))}.tactile #driveHUD{left:calc(176px + var(--ga));top:10px}.tactile #task{left:calc(176px + var(--ga));top:62px}.tactile #bonjour{bottom:calc(84px + var(--bas))}.tactile #nav #street{max-width:30vw}#g-idee{bottom:calc(32px + var(--bas));right:calc(80px + var(--dr))}#g-frein{right:calc(144px + var(--dr))}.tactile #pocket-toggle{bottom:calc(96px + var(--bas))!important}}`;document.head.append(css);
 const el=document.createElement('div');el.id='manche';el.innerHTML='<i></i>';el.setAttribute('aria-hidden','true');document.body.append(el);
 let doigt=null;const pouce=el.firstChild,poser=e=>{
  const b=el.getBoundingClientRect(),R=b.width/2;let x=(e.clientX-b.left-R)/R,y=(e.clientY-b.top-R)/R;const l=hypot(x,y);if(l>1){x/=l;y/=l}
  manche.x=l<.14?0:x;manche.y=l<.14?0:y;manche.force=min(1,l);pouce.style.transform='translate('+x*R*.62+'px,'+y*R*.62+'px)';el.classList.toggle('vite',l>.88)};
 const lever=()=>{doigt=null;manche.x=manche.y=manche.force=0;pouce.style.transform='';el.classList.remove('vite')};
 el.onpointerdown=e=>{doigt=e.pointerId;el.setPointerCapture(doigt);poser(e)};el.onpointermove=e=>{if(e.pointerId===doigt)poser(e)};el.onpointerup=el.onpointercancel=el.onlostpointercapture=lever;addEventListener('blur',lever);
 const bouton=(id,nom,dessin,f)=>{const b=document.createElement('button');b.type='button';b.id=id;b.className='geste';b.setAttribute('aria-label',nom);b.innerHTML=dessin;if(f)b.onclick=f;document.body.append(b);return b};
 if(EN){
  bouton('g-parler','Parler aux joueurs proches','<svg viewBox="0 0 24 24"><path d="M4 4h16v12H10l-5 4v-4H4z"/></svg>',()=>ligne?.parler());
  bouton('g-idee','Proposer une amélioration','<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.5.4.8 1 .8 1.7h5.6c0-.7.3-1.3.8-1.7A6 6 0 0 0 12 3z"/></svg>',()=>ligne?.proposer())
 }
 const frein=bouton('g-frein','Frein','Frein');frein.hidden=true;frein.onpointerdown=e=>{frein.setPointerCapture(e.pointerId);keys.add(' ')};frein.onpointerup=frein.onpointercancel=frein.onlostpointercapture=()=>keys.delete(' ');
 setInterval(()=>{frein.hidden=!car},250);
 // L'écran ne s'éteint pas pendant qu'on joue.
 const veille=()=>{if(document.visibilityState==='visible')navigator.wakeLock?.request('screen').catch(()=>{})};addEventListener('pointerdown',veille,{once:true});document.addEventListener('visibilitychange',veille);
 const P=document.querySelectorAll('#menu>p');if(P.length>2){P[0].textContent='Explore Morges librement ou lance le circuit de 11 étapes. Glisse un doigt sur l’image pour regarder autour de toi.';P[1].textContent='Le manche en bas à gauche te fait marcher ; pousse-le à fond pour courir. Près d’une voiture, touche « Monter en voiture ». En conduisant, il sert à accélérer, reculer et tourner.';P[2].remove()}
}
