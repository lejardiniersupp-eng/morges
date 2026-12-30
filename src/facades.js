// Façades réelles des écoles et des commerces : dessinées en mètres d'après des photos publiques regardées à l'œil
// (aucune image copiée), posées sur les volumes swissBUILDINGS3D. Chaque trame part du haut du mur.
const REELLES={
 // Beausobre : béton brun-gris préfabriqué, fenêtres par deux, bandes verticales sombres, stores orange.
 beausobre:{w:14.4,h:3.45,d(r,f){
  r('#a59b8f',0,0,14.4,3.45);r('#b7ada0',0,0,14.4,.42);r('#8a8177',0,.42,14.4,.05);
  for(let i=0;i<4;i++){const x=i*3.6;r('#b5ab9e',x,0,.5,3.45);r('#8b8278',x+.5,.45,.05,3);
   r('#4b342a',x+.62,.55,2.86,2.75);for(const [k,s] of [[0,[1,.25,.8,.5][i]],[1,[.3,1,.45,.9][i]]])f(x+.68+k*1.6,.62,1.12,2.6,{cadre:'#d9cfc0',store:s,col:'#d08a3e',div:[.62]});r('#5d4133',x+1.86,.55,.36,2.75)}
 }},
 // Administration : bandeaux d'aluminium blanc, longues fenêtres à lamelles grises.
 aluminium:{w:12,h:3.3,d(r,f){r('#eef0ef',0,0,12,3.3);for(let j=0;j<4;j++)r('#cfd4d4',0,.28*j+.26,12,.02);for(let i=0;i<8;i++)f(i*1.5+.04,1.2,1.42,1.75,{cadre:'#8d9496',store:[.9,.6,1,.3][i%4],col:'#b9bfc0'});r('#dfe3e2',0,3,12,.3)}},
 // Halle de sport : panneaux clairs, bande vitrée sous le toit.
 halle:{w:12,h:9,d(r,f){r('#c4beb3',0,0,12,9);for(let i=0;i<5;i++)r('#a9a398',i*2.4,0,.04,9);for(let j=1;j<4;j++)r('#b0aa9f',0,j*2.4,12,.035);for(let i=0;i<10;i++)f(i*1.2+.05,.7,1.1,1.35,{cadre:'#5a5f60'});r('#8f8a80',0,0,12,.35)}},
 // Chanel : bandeaux blancs, fenêtres sombres en longueur à montants anthracite.
 chanel:{w:16,h:3.7,d(r,f){r('#f1f1ec',0,0,16,3.7);r('#dcdcd6',0,1.13,16,.05);r('#e4e4de',0,.55,16,.015);
  for(let i=0;i<8;i++)f(i*2+.03,1.2,1.94,2.05,{cadre:'#2e3335',store:[0,0,.35,0,0,.8,0,0][i],col:'#c8cbc8',div:[],mont:[.32]});r('#c9c9c3',0,3.25,16,.06)}},
 chanelSport:{w:16,h:6.4,d(r,f){r('#efefe9',0,0,16,6.4);for(let i=0;i<4;i++)r('#d9d9d2',i*4,0,.03,6.4);for(let i=0;i<8;i++)f(i*2+.03,3.7,1.94,2.4,{cadre:'#2e3335',mont:[.5]});r('#d9d9d2',0,3.6,16,.05)}},
 // Gracieuse : dalles blanches, allèges bleu-gris, vitrage en bande.
 gracieuse:{w:12,h:3.5,d(r,f){r('#f0efe9',0,0,12,.42);r('#7f95a3',0,.42,12,3.08);for(let i=0;i<8;i++){f(i*1.5+.04,.48,1.42,1.95,{cadre:'#eceeea',store:[0,.5,0,1,.2,0,.7,0][i],col:'#d8d6cb'});r('#8fa4b1',i*1.5+.05,2.5,1.4,.95);r('#e6e8e4',i*1.5,.42,.05,3.08)}}},
 // Burtignière : panneaux pâles à peine lilas, bandes de fenêtres grises.
 burtigniere:{w:12,h:3.4,d(r,f){r('#e6e3e8',0,0,12,3.4);for(let i=0;i<4;i++)r('#cdc9d1',i*3,0,.03,3.4);r('#cdc9d1',0,1.02,12,.03);for(let i=0;i<10;i++)f(i*1.2+.03,1.1,1.14,1.65,{cadre:'#70757b',store:[.2,.6,0,1,.4][i%5],col:'#bcbfc2'});r('#d6d2da',0,2.8,12,.6)}},
 vogeaz:{w:12,h:4,d(r,f){r('#ecebe6',0,0,12,4);r('#d2d1cb',0,.95,12,.05);for(let i=0;i<4;i++){r('#c0bfb8',i*3+.25,1.02,2.6,2.98);f(i*3+.38,1.15,2.34,2.65,{cadre:'#6b5747',store:[0,.3,0,.6][i],col:'#d4cfc2',mont:[.33,.66]})}}},
 // Collège Jacques-Dubochet : bandeaux blancs nervurés, vitrages sombres continus, stores gris.
 dubochet:{w:12,h:3.35,d(r,f){r('#dfe0db',0,0,12,1.35);for(let i=0;i<60;i++)r(i%2?'#c7c9c4':'#eceeea',i*.2,.08,.1,1.15);r('#f3f4f0',0,0,12,.09);r('#b7bab6',0,1.25,12,.1);r('#3b4146',0,1.35,12,2);for(let i=0;i<8;i++)f(i*1.5+.04,1.38,1.42,1.9,{cadre:'#54595c',store:[1,0,.7,0,1,.4,0,0][i],col:'#6f757a'})}},
 // Petit-Dézaley : bandeaux ocre, trame de vitrages clairs, pilotis bleus.
 dezaley:{w:14,h:3.75,d(r,f){r('#b98436',0,0,14,.92);r('#8d6124',0,.92,14,.06);r('#d09a49',0,0,14,.07);for(let i=1;i<7;i++)r('#a5742c',i*2,.05,.025,.85);r('#c9cdcb',0,.98,14,2.77);for(let i=0;i<7;i++){f(i*2+.05,1.02,.92,1.9,{cadre:'#e2e4e1',store:[0,.4,1,0,.2,.7,0][i],col:'#e3e0d6'});f(i*2+1.02,1.02,.92,1.9,{cadre:'#e2e4e1',store:[.5,0,.3,1,0,0,.8][i],col:'#e3e0d6'});r('#8c969a',i*2+.05,2.98,1.9,.7)}}},
 dezaleyRez:{w:12,h:3,d(r,f){r('#4c5558',0,0,12,3);for(let i=0;i<6;i++)f(i*2+.1,.2,1.8,2.6,{cadre:'#9aa3a5',mont:[.5]});for(let i=0;i<3;i++)r('#2f6fb2',i*4+.05,0,.28,3)}},
 // Collège du Bluard : crépi crème, encadrements gris, hautes fenêtres à croisillons.
 bluard:{w:9,h:4.2,d(r,f){r('#efe3c4',0,0,9,4.2);r('#d9ceb2',0,0,9,.22);r('#a7a297',0,.22,9,.05);for(let i=0;i<3;i++){const x=i*3+.8;r('#a9a69b',x-.17,.98,1.74,2.62);f(x,1.15,1.4,2.3,{cadre:'#f5f3ea',div:[.28,.64],mont:[.5]});r('#b8b4a8',x-.25,3.5,1.9,.14)}}},
 // CEPM Marcelin : béton teinté bleu nuit, grandes baies carrées à stores blancs, décalées d'un étage à l'autre.
 cepm:{w:13.6,h:6.6,aligne:2,d(r,f){r('#6f7cb0',0,0,13.6,6.6);for(let i=0;i<60;i++)r(i%2?'rgba(255,255,255,.035)':'rgba(20,25,60,.05)',(i*2.37)%13.6,(i*.71)%6.6,1.6,.5);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const x=(i*3.4+.55+j*.85)%13.6;for(const u of [x,x-13.6]){r('#46507c',u-.06,.72+j*3.3,2.32,1.82);f(u,.8+j*3.3,2.2,1.68,{cadre:'#33394d',store:[1,.35,1,.7,.9,1,.2,1][i+j*4],col:'#eceeec'})}}}},
 // Gymnase de Marcelin : boîte de verre sombre, lames opaques irrégulières.
 gymnase:{w:14.4,h:3.6,d(r,f){r('#23282c',0,0,14.4,3.6);for(let i=0;i<12;i++){if([2,5,6,10].includes(i))r('#3b434a',i*1.2+.04,.12,1.12,3.36);else f(i*1.2+.04,.12,1.12,3.36,{cadre:'#15191c',ciel:1})}r('#101315',0,0,14.4,.1)}},
 // École d'agriculture : crépi clair, chaînes de pierre, fenêtres à petits bois.
 agri:{w:9.6,h:3.8,d(r,f){r('#e9dfc6',0,0,9.6,3.8);r('#cbbf9f',0,3.66,9.6,.14);for(let i=0;i<4;i++){const x=i*2.4+.55;r('#c4b896',x-.13,.82,1.56,2.36);f(x,.94,1.3,2.05,{cadre:'#f4f1e6',div:[.34,.67],mont:[.5]});r('#d3c8aa',x-.2,3.1,1.7,.12)}}},
 ferme:{w:10,h:5,d(r,f){r('#d9cdb4',0,0,10,5);r('#8b6a49',0,0,10,2.1);for(let i=0;i<40;i++)r('#77583b',i*.25,0,.03,2.1);r('#6d4f34',3,2.6,2.8,2.4);for(let i=0;i<9;i++)r('#5c4129',3+i*.31,2.6,.02,2.4);f(7,3,1.2,1.1,{cadre:'#efe9da',mont:[.5]})}},
 // Centres commerciaux : Charpentiers (verre bleuté, piles de pierre au rez) et La Gottaz (bardage anthracite, lames).
 vitrine:{w:12,h:4.4,d(r,f){r('#c9b48f',0,0,12,4.4);r('#b09b77',0,0,12,.08);for(let i=0;i<3;i++){r('#d8c5a2',i*4,0,.55,4.4);r('#9f8b68',i*4+.55,0,.05,4.4);r('#d9dad5',i*4+.6,.2,3.4,.75);r(['#d8501f','#3d6f55','#2f5073'][i],i*4+.75,.32,2.1,.5);f(i*4+.62,1,3.36,3.3,{cadre:'#474c4e',mont:[.33,.66],vit:1})}}},
 gottaz:{w:12,h:3.9,d(r,f){r('#55585a',0,0,12,3.9);for(let i=0;i<4;i++){r('#44474a',i*3,0,.04,3.9);r('#44474a',0,i,12,.025)}for(let i=0;i<36;i++)r(i%2?'#8f9597':'#6c7173',4.5+i*.12,.15,.06,3.6);f(.2,1.1,4.1,1.9,{cadre:'#2b2e30',mont:[.25,.5,.75]});f(9,1.1,2.8,1.9,{cadre:'#2b2e30',mont:[.5]})}},
 gottazRez:{w:12,h:4,d(r,f){r('#4b4e50',0,0,12,4);for(let i=0;i<4;i++)f(i*3+.08,.75,2.84,3.2,{cadre:'#2b2e30',mont:[.5],vit:1});r('#eef0ee',.4,.12,3.2,.5);r('#d8501f',4.6,.12,2.6,.5);r('#3f7f58',8.4,.12,2.6,.5)}},
 // Boutiques de stations-service.
 boutique:{w:9,h:3.6,d(r,f){r('#eceeec',0,0,9,3.6);for(let i=0;i<5;i++)f(i*1.8+.05,.75,1.7,2.75,{cadre:'#5b6163',vit:1})}},
 brique:{w:9,h:3.6,d(r,f){r('#b5502c',0,0,9,3.6);for(let j=0;j<18;j++)r('#9d4122',0,j*.2,9,.02);f(.5,1,3.6,2.5,{cadre:'#3d4143',mont:[.33,.66],vit:1})}},
 boutiqueOrange:{w:9,h:3.8,d(r,f){r('#f0f1ee',0,0,9,3.8);r('#e2631c',0,.2,9,.42);for(let i=0;i<4;i++)f(i*2.25+.1,.95,2.05,2.8,{cadre:'#8b9193',vit:1})}},
 boutiqueVerte:{w:9,h:3.8,d(r,f){r('#3f9a4e',0,0,9,.95);r('#eef0ec',0,.95,9,2.85);for(let i=0;i<4;i++)f(i*2.25+.08,1,2.1,2.75,{cadre:'#4a4f51',vit:1})}},
 boutiqueGrise:{w:9,h:4,d(r,f){r('#a9aeae',0,0,9,4);for(let i=0;i<45;i++)r(i%2?'#b9bebe':'#989d9e',i*.2,0,.1,1.3);r('#f2c21b',0,1.3,9,.12);r('#eceeec',0,1.42,9,.12);for(let i=0;i<4;i++)f(i*2.25+.1,1.55,2.05,2.4,{cadre:'#4a4f51',vit:1})}},
 pavillon:{w:9.6,h:3.4,d(r,f){r('#e8eae8',0,0,9.6,3.4);for(let i=0;i<4;i++)r('#b9bfbf',i*2.4,0,.05,3.4);for(const i of [0,1,3])f(i*2.4+.45,.85,1.5,1.35,{cadre:'#7a8285',store:[.3,0,.8,.5][i],col:'#cfd3d0'});r('#8a9294',2*2.4+.7,.75,1,2.65);r('#aab0b0',0,0,9.6,.14)}}
};
// Volume du jeu → façade [étages, rez éventuel, hauteur du rez]. Les volumes récents sont repérés par un point.
const REELS_VOLUMES={24:['beausobre'],286:['beausobre'],2397:['aluminium'],0:['halle'],2549:['pavillon'],1041:['gracieuse'],908:['gracieuse'],1435:['burtigniere'],2561:['burtigniere'],1841:['vogeaz'],2633:['vogeaz'],2039:['dubochet'],
 1916:['dezaley','dezaleyRez',2.9],1518:['bluard'],197:(x,z)=>z> -1160?['cepm']:x< -880?['gymnase']:z< -1229?['halle']:x> -815&&z> -1187?['pavillon']:['gymnase'],18:['agri'],22:['agri'],129:['ferme'],1936:['boutiqueGrise'],1596:['gottaz','gottazRez',4]};
const REELS_LIEUX=[[40,-1215,45,['chanel']],[52,-1200,16,['chanelSport']],[-798.4,-376,14,['pavillon']]];
// Maison au-dessus d'un commerce, décrite d'après photos (usine/vraies.py etages), peinte à la largeur et à la hauteur du mur réel (src/commerces.js).
const nuance=(h,k)=>'#'+[1,3,5].map(i=>clamp(Math.round(parseInt(h.slice(i,i+2),16)*k),0,255).toString(16).padStart(2,'0')).join('');
function immeuble(e,w,h){
 const l0=clamp(e.largeur||1.2,.6,3.4),n=max(1,Math.round(w/max(e.axe||l0*1.8,l0+(e.volet?l0*1.08:.3)))),axe=w/n,l=min(l0,axe/(e.volet?2.12:1.12)),mur=e.mur||'#e4d9c6',haut=min(e.haut||1.6,h-.55),cadre=e.cadre||'#efece4',vant=clamp(e.vantaux||2,1,4),rangs=clamp(e.rangs||1,1,4);
 const mont=Array.from({length:vant-1},(_,i)=>(i+1)/vant),div=Array.from({length:rangs-1},(_,i)=>(i+1)/rangs),y=(h-haut)*.42;
 const fond=(r,H)=>{r(mur,0,0,w,H);if(e.pierre)for(let j=0;j<H/.42;j++){r(nuance(mur,.86),0,j*.42,w,.018);for(let i=0;i<w/.8;i++)r(nuance(mur,.88),i*.8+(j%2)*.4,j*.42,.016,.42)}};
 const baie=(r,f,i,Y,k)=>{const x=(i+.5)*axe-l/2,m=e.encadrement?.13:0;
  if(m){r(e.encadrement,x-m,Y-m,l+2*m,k+2*m);r(nuance(e.encadrement,1.04),x-m-.06,Y+k+m-.02,l+2*m+.12,.1);r('rgba(30,25,20,.25)',x-m-.06,Y+k+m+.08,l+2*m+.12,.03)}
  f(x,Y,l,k,{cadre,mont,div,store:e.store?[0,.35,0,.8,.15][i%5]:0,col:e.store||'#ccc'});
  if(e.volet)for(const s of [-1,1]){const v=l*.49,X=s<0?x-m-v-.03:x+l+m+.03;r('rgba(20,20,20,.22)',X+.03,Y+.03,v,k);r(e.volet,X,Y,v,k);for(let q=.08;q<k-.06;q+=.085)if(abs(q-k/2)>.06)r(nuance(e.volet,.74),X+.05,Y+q,v-.1,.026)}
  if(e.balcon){const g=e.genre==='ancien'?min(.42,k*.26):.95,a=e.genre==='ancien'?0:.35;if(a)r(nuance(mur,.8),x-a,Y+k+.02,l+2*a,.14);r(e.balcon,x-a,Y+k-g,l+2*a,.045);r(e.balcon,x-a,Y+k-.05,l+2*a,.04);for(let q=0;q<=l+2*a;q+=.12)r(e.balcon,x-a+q,Y+k-g,.022,g)}};
 return {w,h,rez:{w,h:3.4,d(r,f){fond(r,3.4);for(let i=0;i<n;i+=2)baie(r,f,i,.75,min(haut,1.55));r(nuance(mur,.78),0,2.85,w,.55)}},d(r,f){fond(r,h);
  if(e.genre==='bardage'){for(let i=0;i<w/.3;i++)r(nuance(mur,i%2?.92:1.04),i*.3,0,.15,h);f(w*.2,h*.35,w*.6,min(1,h*.3),{cadre,mont});return}
  if(e.genre==='bandes'){r(nuance(mur,.9),0,y-.06,w,.05);const k=max(2,Math.round(w/1.25));for(let i=0;i<k;i++)f(i*w/k+.02,y,w/k-.04,haut,{cadre,div,store:e.store?[.2,.7,0,1,.4][i%5]:[0,.5,0,0,.25][i%5],col:e.store||'#d5d3cb'});if(e.balcon){r(e.balcon,0,h-.95,w,.05);for(let q=0;q<w;q+=.13)r(e.balcon,q,h-.95,.022,.95)}return}
  for(let i=0;i<n;i++)baie(r,f,i,y,haut)}}
}
function facadeReelle(kind,maison,px){
 const R=maison||REELLES[kind.slice(5)],W=maison?Math.round(R.w*px):R.w>12.5?2048:1024,k=W/R.w,sheet=canvas(W,Math.round(R.h*k)),c=sheet.getContext('2d');
 const r=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x*k,y*k,Math.max(1,w*k),Math.max(1,h*k))};
 const f=(x,y,w,h,{cadre='#444',store=0,col='#ccc',div=[],mont=[],vit=0,ciel=0}={})=>{
  r('rgba(30,30,35,.35)',x-.03,y-.04,w+.06,h+.07);r(cadre,x,y,w,h);const b=.055,X=x+b,Y=y+b,w2=w-2*b,h2=h-2*b;
  const g=c.createLinearGradient(0,Y*k,0,(Y+h2)*k);g.addColorStop(0,ciel?'#6f879a':'#5e7482');g.addColorStop(.5,ciel?'#4c6273':'#3f515d');g.addColorStop(1,vit?'#5d5a52':'#2a353d');c.fillStyle=g;c.fillRect(X*k,Y*k,w2*k,h2*k);
  if(vit)for(let i=0;i<7;i++)r(['rgba(230,180,90,.35)','rgba(220,220,210,.28)','rgba(180,70,50,.3)','rgba(90,130,90,.3)'][i%4],X+i*w2/7+.04,Y+h2*(.45+(i%3)*.1),w2/9,h2*(.4-(i%3)*.08));
  c.fillStyle='rgba(235,245,250,.13)';c.beginPath();c.moveTo((X+w2*.12)*k,Y*k);c.lineTo((X+w2*.42)*k,Y*k);c.lineTo((X+w2*.2)*k,(Y+h2)*k);c.lineTo(X*k,(Y+h2)*k);c.lineTo(X*k,(Y+h2*.4)*k);c.fill();
  if(store){r(col,X,Y,w2,h2*store);for(let q=.06;q<h2*store;q+=.09)r('rgba(0,0,0,.13)',X,Y+q,w2,.018)}
  for(const q of div)r(cadre,X,Y+h2*q,w2,.045);for(const q of mont)r(cadre,X+w2*q-.025,Y,.05,h2)
 };
 R.d(r,f);
 for(let i=0;i<(maison?1200:9000);i++){c.fillStyle=rnd()<.5?'rgba(30,20,10,.03)':'rgba(255,255,255,.045)';c.fillRect(rnd()*W,rnd()*sheet.height,1+rnd()*3,1+rnd()*3)}
 if(maison)return sheet;
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;return tex
}
// Renvoie une fonction qui pose les triangles de mur, ou null si le volume garde son aspect d'origine.
function murReel(idx,coords,tris,split,y0,dest){
 let T0=REELS_VOLUMES[idx];
 if(!T0&&idx>=facadesReelles.officiels){
  let x=0,z=0,n=coords.length/3;for(let i=0;i<coords.length;i+=3){x+=coords[i]/n;z+=coords[i+1]/n}
  let best=1e9;for(const [a,b,rayon,t] of [...REELS_LIEUX,...facadesReelles.lieux]){const d=hypot(a-x,b-z);if(d<rayon&&d/rayon<best){best=d/rayon;T0=t}}
 }
 if(!T0)return null;
 const plans=[],plan=(n,p)=>{let l=hypot(n.x,n.z)||1,a=n.x/l,b=n.z/l;if(a<-.001||abs(a)<=.001&&b<0){a=-a;b=-b}const o=a*p.x+b*p.z;return [a,b,o]};
 const cherche=q=>{let m=null,e=.8;for(const p of plans)if(p[0]*q[0]+p[1]*q[1]>.985&&abs(p[2]-q[2])<e){e=abs(p[2]-q[2]);m=p}return m};
 const murs=[];
 const v=i=>({x:coords[i*3],y:coords[i*3+2]-372,z:coords[i*3+1]});
 for(let i=0;i<split;i+=3){
  const a=v(tris[i]),b=v(tris[i+1]),c=v(tris[i+2]),n={x:(b.y-a.y)*(c.z-a.z)-(b.z-a.z)*(c.y-a.y),z:(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)};
  const s=hypot(n.x,n.z);if(s>1e-4){const q=plan(n,a);murs.push([s,q,max(a.y,b.y,c.y),[a,b,c].map(k=>[k.z*q[0]-k.x*q[1]])])}
 }
 // Les grands pans d'abord : les petits triangles s'alignent sur eux.
 for(const [,q,h] of murs.sort((a,b)=>b[0]-a[0])){const p=cherche(q);if(p)p[3]=max(p[3],h);else plans.push([...q,h])}
 const faite=max(...plans.map(p=>p[3]));

 const pose=(fac,type,poly,q,top)=>{
  const R=REELLES[type];
  for(let i=1;i<poly.length-1;i++)for(const p of [poly[0],poly[i],poly[i+1]]){
   fac.p.push(p.x,p.y,p.z);fac.uv.push((p.z*q[0]-p.x*q[1])/R.w,1-(top-p.y)/R.h);const ao=clamp(.86+(p.y-y0+372)*.03,.8,1);fac.c.push(ao,ao,ao)
  }
 };
 const coupe=(P,sens,limite)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],u=(a.y-limite)*sens,w=(b.y-limite)*sens;if(u>=0)o.push(a);if(u*w<0){const t=u/(u-w);o.push({x:a.x+(b.x-a.x)*t,y:limite,z:a.z+(b.z-a.z)*t})}}return o};
 return (a,b,c,n)=>{
  const [haut,rez,hr=0]=typeof T0==='function'?T0((a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3):T0,limite=y0-372+hr,H=dest('reel|'+haut),B=rez&&dest('reel|'+rez);
  if(abs(n.y)>.6){pose(H,haut,[a,b,c].map(p=>({x:p.x,y:p.y,z:p.z})),[1,0],a.y+.2);return}
  let q=plan(n,a),p=cherche(q),top=p?p[3]:max(a.y,b.y,c.y);if(p)q=p;let P=[a,b,c].map(p=>({x:p.x,y:p.y,z:p.z}));
  if(REELLES[haut].aligne){const e=REELLES[haut].h/REELLES[haut].aligne;top=faite-Math.floor((faite-top+.3)/e)*e}
  if(!rez||top<limite+1.2){pose(H,haut,P,q,top);return}
  // Terrain en pente : la vitrine ne se pose que là où le sol arrive à son seuil, et sur un seul étage.
  if(p&&p[4]===undefined){let m=1e9,M=-1e9;for(const [,r,,A] of murs)if(cherche(r)===p)for(const k of A){m=min(m,k[0]);M=max(M,k[0])}
   p[4]=[.1,.35,.65,.9].filter(s=>{const e=m+(M-m)*s,x=p[0]*p[2]-p[1]*e,z=p[1]*p[2]+p[0]*e;return abs(groundY(x,z)-(limite-hr))<1.3}).length>2}
  if(p&&!p[4]){pose(H,haut,P,q,top);return}
  const bas=limite-hr-1.3,u=coupe(P,1,limite),w=coupe(coupe(P,-1,limite),1,bas),y=coupe(P,-1,bas);
  if(u.length>2)pose(H,haut,u,q,top);if(w.length>2)pose(B,rez,w,q,limite);if(y.length>2)pose(H,haut,y,q,top)
 }
}
const facadesReelles={officiels:models.length-(mesures.maisons?.neuves||[]).filter(n=>n[3]).length,lieux:[]};
// Toits sur piliers : les murs du volume plein remontent à la sous-face, le dessous s'ouvre (usine/auvents.py).
{
 const dedans=(p,x,z)=>{let d=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])d=!d;return d};
 for(const lieu of mesures.maisons?.auvents||[]){
  const p=lieu[1],xs=p.filter((_,i)=>!(i%2)),zs=p.filter((_,i)=>i%2),cx=xs.reduce((a,b)=>a+b)/xs.length,cz=zs.reduce((a,b)=>a+b)/zs.length;
  const bas=min(...xs.map((x,i)=>groundY(x,zs[i])),groundY(cx,cz))+372+lieu[2];lieu.y=bas-372;lieu.centre=[cx,cz];
  const G=1.09,grand=p.map((v,i)=>i%2?cz+(v-cz)*G:cx+(v-cx)*G),r=max(...xs.map((x,i)=>hypot(x-cx,zs[i]-cz)))+2;
  for(const m of models){
   const [c,t,split]=m;let pres=false;for(let i=0;i<c.length&&!pres;i+=3)pres=hypot(c[i]-cx,c[i+1]-cz)<r;if(!pres)continue;
   let s=0;const garde=[];
   for(let i=0;i<t.length;i+=3){
    const x=(c[t[i]*3]+c[t[i+1]*3]+c[t[i+2]*3])/3,z=(c[t[i]*3+1]+c[t[i+1]*3+1]+c[t[i+2]*3+1])/3,h=max(c[t[i]*3+2],c[t[i+1]*3+2],c[t[i+2]*3+2]);
    if(h<bas+3.4&&dedans(grand,x,z))continue; // l'auvent entier est redessiné par src/lieux.js
    if(i<split){if(dedans(grand,x,z))for(let k=0;k<3;k++){const n=t[i+k]*3;if(c[n+2]<bas){c.push(c[n],c[n+1],bas);t[i+k]=c.length/3-1}}s+=3}
    garde.push(t[i],t[i+1],t[i+2])
   }
   m[1]=garde;m[2]=s
  }
 }
}
// Arrêts et aires de jeux relevés un à un : les anciens modèles posés au jugé ne restent qu'à la gare.
if(mesures.arrets?.length){
 const gare=(x,z)=>x> -215&&x< -140&&z> -485&&z< -360;
 verges.stops=(verges.stops||[]).filter(s=>gare(s[0],s[1])||hypot(s[0]+359.95,s[1]+800.12)<1);places.bus=places.bus.filter(p=>gare(p.x,p.z))
}
// Une vraie devanture remplace la porte d'immeuble dessinée au même endroit du mur.
if(mesures.commerces?.d)survey.doors=survey.doors.filter(([x,z])=>!mesures.commerces.d.some(([a,b,nx,nz,w])=>{const u=(x-a)*nz-(z-b)*nx,d=(x-a)*nx+(z-b)*nz;return abs(u)<w/2+.75&&abs(d)<1.6}));
