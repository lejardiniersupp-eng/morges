// Commerces, restaurants, bars, services : une devanture par lieu réel, sur son vrai mur (usine/commerces.py).
// Enseigne = métier. Aucun nom d'entreprise, aucune marque, aucune photo reprise ; couleurs et stores d'après photos regardées.
// mesures.commerces.d : [x, z, nx, nz, largeur, scène, enseigne, famille, style]
// style : [enseigne, fond, encre, cadre, soubassement, mur, vitrage, arcade, store, toile, toile2, porte, tables, parasols, couleur, plantes, saillie]
if(mesures.commerces?.d){
 // Planche des enseignes : mots en blanc, teintés par la couleur du sommet. Puis un pictogramme par famille de métier.
 const EH=6144,E=canvas(2048,EH),ec=E.getContext('2d'),mots=new Map();let ex=6,ey=4;
 ec.textBaseline='middle';ec.fillStyle='#fff';ec.strokeStyle='#fff';ec.lineCap=ec.lineJoin='round';
 const POLICES=['bold 40px "Segoe UI", Arial','bold 40px Georgia','italic bold 40px Georgia','bold 40px "Trebuchet MS", Arial'];
 const mot=(t,f)=>{
  const k=f+t;let m=mots.get(k);if(m)return m;
  ec.font=POLICES[f];const w=ec.measureText(t).width+10;if(ex+w>2042){ex=6;ey+=50}
  if(ey>EH-236){console.warn('Enseigne sans place : '+t);return null};
  ec.fillText(t,ex+4,ey+25);m=[ex/2048,1-(ey+48)/EH,(ex+w)/2048,1-(ey+2)/EH,w/46];mots.set(k,m);ex+=w+8;return m
 };
 const PICTOS={
  tasse(c){c.fillRect(24,46,58,40);c.beginPath();c.arc(53,84,29,0,pi);c.fill();c.lineWidth=8;c.beginPath();c.arc(84,64,13,-1.4,1.4);c.stroke();c.fillRect(16,110,74,7);c.lineWidth=5;for(const x of [40,56,72]){c.beginPath();c.moveTo(x,36);c.quadraticCurveTo(x+8,27,x,18);c.stroke()}},
  verre(c){c.beginPath();c.moveTo(24,18);c.lineTo(104,18);c.lineTo(66,66);c.lineTo(62,66);c.fill();c.fillRect(60,60,8,44);c.fillRect(38,102,52,8)},
  chope(c){c.fillRect(28,42,52,72);c.lineWidth=9;c.strokeRect(80,56,20,38);for(const x of [34,54,74]){c.beginPath();c.arc(x,38,15,0,tau);c.fill()}},
  couverts(c){for(const x of [30,40,50])c.fillRect(x,16,6,34);c.fillRect(30,46,26,10);c.fillRect(38,50,10,64);c.beginPath();c.ellipse(86,38,13,24,0,0,tau);c.fill();c.fillRect(81,50,10,64)},
  ciseaux(c){c.lineWidth=9;for(const s of [-1,1]){c.beginPath();c.moveTo(64-26*s,16);c.lineTo(64+17*s,84);c.stroke();c.beginPath();c.arc(64+22*s,98,13,0,tau);c.stroke()}},
  lunettes(c){c.lineWidth=9;for(const x of [36,92]){c.beginPath();c.arc(x,68,22,0,tau);c.stroke()}c.beginPath();c.arc(64,66,9,pi,tau);c.stroke()},
  croix(c){c.fillRect(48,16,32,96);c.fillRect(16,48,96,32)},
  livre(c){c.beginPath();c.moveTo(64,36);c.quadraticCurveTo(38,18,12,30);c.lineTo(12,98);c.quadraticCurveTo(38,86,61,104);c.lineTo(61,36);c.fill();c.beginPath();c.moveTo(67,36);c.quadraticCurveTo(92,18,116,30);c.lineTo(116,98);c.quadraticCurveTo(90,86,67,104);c.fill()},
  pain(c){c.lineWidth=20;c.beginPath();c.arc(64,84,40,pi*1.02,tau*.99);c.stroke();c.globalCompositeOperation='destination-out';c.lineWidth=4;for(let i=1;i<6;i++){const a=pi+i*pi/6;c.beginPath();c.moveTo(64+cos(a)*28,84+sin(a)*28);c.lineTo(64+cos(a+.12)*52,84+sin(a+.12)*52);c.stroke()}c.globalCompositeOperation='source-over'},
  panier(c){c.beginPath();c.moveTo(14,52);c.lineTo(114,52);c.lineTo(100,108);c.lineTo(28,108);c.fill();c.lineWidth=8;c.beginPath();c.arc(64,52,32,pi,tau);c.stroke()},
  bague(c){c.lineWidth=10;c.beginPath();c.arc(64,80,30,0,tau);c.stroke();c.beginPath();c.moveTo(46,18);c.lineTo(82,18);c.lineTo(94,32);c.lineTo(64,54);c.lineTo(34,32);c.fill()},
  cintre(c){c.lineWidth=8;c.beginPath();c.arc(64,30,11,pi*.9,pi*2.4);c.lineTo(64,50);c.lineTo(14,92);c.lineTo(114,92);c.lineTo(64,50);c.stroke()},
  soulier(c){c.beginPath();c.moveTo(16,40);c.lineTo(46,40);c.quadraticCurveTo(58,66,96,72);c.quadraticCurveTo(114,76,114,94);c.lineTo(16,94);c.fill();c.fillRect(16,98,98,8)},
  fleur(c){for(let i=0;i<6;i++){c.beginPath();c.arc(64+cos(i*pi/3)*20,44+sin(i*pi/3)*20,13,0,tau);c.fill()}c.lineWidth=7;c.beginPath();c.moveTo(64,66);c.lineTo(64,116);c.stroke()},
  maison(c){c.beginPath();c.moveTo(64,14);c.lineTo(116,60);c.lineTo(12,60);c.fill();c.fillRect(26,60,76,52)},
  lettre(c){c.fillRect(14,32,100,66);c.globalCompositeOperation='destination-out';c.lineWidth=6;c.beginPath();c.moveTo(16,36);c.lineTo(64,72);c.lineTo(112,36);c.stroke();c.globalCompositeOperation='source-over'},
  note(c){c.fillRect(48,18,9,72);c.fillRect(96,12,9,68);c.fillRect(48,14,57,16);for(const [x,y] of [[40,92],[88,82]]){c.beginPath();c.ellipse(x,y,18,13,-.3,0,tau);c.fill()}},
  roue(c){c.lineWidth=7;for(const x of [32,96]){c.beginPath();c.arc(x,82,24,0,tau);c.stroke()}c.beginPath();c.moveTo(32,82);c.lineTo(52,44);c.lineTo(84,44);c.lineTo(96,82);c.moveTo(52,44);c.lineTo(66,82);c.lineTo(84,44);c.moveTo(66,82);c.lineTo(32,82);c.stroke()},
  tel(c){c.fillRect(38,12,52,104);c.globalCompositeOperation='destination-out';c.fillRect(44,24,40,70);c.beginPath();c.arc(64,105,5,0,tau);c.fill();c.globalCompositeOperation='source-over'},
  patte(c){c.beginPath();c.ellipse(64,82,26,21,0,0,tau);c.fill();for(const [x,y] of [[28,56],[50,34],[78,34],[100,56]]){c.beginPath();c.ellipse(x,y,11,15,0,0,tau);c.fill()}},
  outil(c){c.lineWidth=17;c.beginPath();c.moveTo(44,84);c.lineTo(88,40);c.stroke();c.lineWidth=11;for(const [x,y,a] of [[32,96,2.4],[98,30,-.78]]){c.beginPath();c.arc(x,y,16,a+.7,a+tau-.7);c.stroke()}},
  glace(c){c.beginPath();c.moveTo(34,60);c.lineTo(94,60);c.lineTo(64,120);c.fill();c.beginPath();c.arc(64,38,29,0,tau);c.fill()},
  avion(c){c.beginPath();c.moveTo(12,70);c.lineTo(112,24);c.lineTo(116,34);c.lineTo(72,66);c.lineTo(52,108);c.lineTo(42,108);c.lineTo(48,76);c.lineTo(26,84);c.fill()},
  goutte(c){c.beginPath();c.moveTo(64,12);c.quadraticCurveTo(106,66,98,86);c.arc(64,84,34,0,pi);c.quadraticCurveTo(22,66,64,12);c.fill()},
  lit(c){c.fillRect(12,34,10,74);c.fillRect(12,78,104,16);c.fillRect(106,78,10,30);c.fillRect(28,58,26,18);c.fillRect(58,54,56,22)},
  haltere(c){c.fillRect(20,38,14,52);c.fillRect(94,38,14,52);c.fillRect(38,48,9,32);c.fillRect(81,48,9,32);c.fillRect(44,59,40,10)}
 };
 const PIC={mode:'cintre',enfant:'cintre',chaussures:'soulier',cordonnier:'soulier',bijoux:'bague',optique:'lunettes',coiffure:'ciseaux',barbier:'ciseaux',beaute:'goutte',parfum:'goutte',audition:'note',pharmacie:'croix',tatouage:'goutte',boulangerie:'pain',boucherie:'panier',fromage:'panier',epicerie:'panier',vrac:'panier',supermarche:'panier',vin:'verre',kiosque:'livre',livres:'livre',papeterie:'livre',imprimerie:'livre',jouets:'maison',cadeaux:'bague',fleurs:'fleur',meubles:'lit',antiquites:'bague',galerie:'maison',mercerie:'ciseaux',photo:'tel',tele:'tel',telephone:'tel',musique:'note',animaux:'patte',velo:'roue',sport:'haltere',moto:'roue',auto:'outil',garage:'outil',agence:'maison',pressing:'cintre',laverie:'goutte',voyages:'avion',immobilier:'maison',banque:'maison',poste:'lettre',police:'maison',restaurant:'couverts',pizzeria:'couverts',asie:'couverts',kebab:'couverts',snack:'couverts',cafe:'tasse',bar:'chope',glaces:'glace',cinema:'maison',hotel:'lit',fitness:'haltere',medical:'croix'};
 const picto={};Object.entries(PICTOS).forEach(([k,f],i)=>{const x=i%16*128,y=EH-182+Math.floor(i/16)*91;ec.save();ec.beginPath();ec.rect(x,y,91,91);ec.clip();ec.translate(x+2,y+2);ec.scale(.68,.68);f(ec);ec.restore();picto[k]=[x/2048,1-(y+91)/EH,(x+91)/2048,1-y/EH]});
 const lots=new Map(),lot=(x,z)=>{const k=Math.floor(x/90)+'/'+Math.floor(z/90);if(!lots.has(k))lots.set(k,{v:{p:[],uv:[]},e:{p:[],uv:[],c:[]},s:vraies.neuf(),d:{p:[],c:[]}});return lots.get(k)};
 const quad=(g,A,B,C,D,u0,v0,u1,v1,col)=>{g.p.push(...A,...B,...C,...A,...C,...D);g.uv.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);if(col)for(let i=0;i<6;i++)g.c.push(...col)};
 const lin=h=>new T.Color(h).toArray(),teintes=new Map(),teinte=h=>{if(!teintes.has(h))teintes.set(h,lin(h));return teintes.get(h)};
 const clair=h=>{const n=parseInt(h.slice(1),16);return ((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)};
 const ombre=(h,k)=>'#'+[1,3,5].map(i=>clamp(Math.round(parseInt(h.slice(i,i+2),16)*k),0,255).toString(16).padStart(2,'0')).join('');
 const occupe=(x,z,r)=>terraceObstacles.some(o=>hypot(o[0]-x,o[1]-z)<r+o[2]);
 const passageGare=(x,z)=>{const [t,d]=stationLocal(x,z);return t> -4&&t<80&&d> -58&&d<9}; // rien au-dessus du passage sous voies : l'obstacle vaudrait aussi dessous
 // Axes de tous les chemins et voies, rangés par carreaux de 16 m : ni table ni plante dessus.
 const axes=new Map();for(const [k,w,p] of city.ways)if(k!=='rail'&&k!=='motorway')for(let i=2;i<p.length;i+=2){const s=[p[i-2],p[i-1],p[i],p[i+1]],a=min(s[0],s[2])-2,b=max(s[0],s[2])+2,c=min(s[1],s[3])-2,d=max(s[1],s[3])+2;for(let u=Math.floor(a/16);u<=b/16;u++)for(let v=Math.floor(c/16);v<=d/16;v++){const q=u+'/'+v;if(!axes.has(q))axes.set(q,[]);axes.get(q).push(s)}}
 const surAxe=(x,z,r)=>(axes.get(Math.floor(x/16)+'/'+Math.floor(z/16))||[]).some(([a,b,c,d])=>{const l=(c-a)**2+(d-b)**2||1,t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/l,0,1);return hypot(a+(c-a)*t-x,b+(d-b)*t-z)<r});
 const libre=(x,z)=>{ // place d'une table : ni sur une chaussée, ni devant un passage, ni dans un jardin privé
  if(passageGare(x,z)||surAxe(x,z,1.75)||surVoieRue(x,z,.5))return false;
  const a=nearestAxis(x,z,12,publicAxes);if(a&&a.dist<(a.w>3.2?a.w*.5+.75:1.75))return false; // un chemin garde 1,1 m libre de chaque côté de son axe
  return !gardenBlocked(x,z,.5)&&!restrictedAccess(x,z,.4)&&!occupe(x,z,.85)&&!passagePoints.some(p=>hypot(p.x-x,p.z-z)<4.6)
 };
 const terrasses=[];
 // Place d'un objet de rayon r devant une vraie devanture : un petit pot peut serrer le mur, une table garde le passage.
 const place=(x,z,r)=>{if(passageGare(x,z)||surVoieRue(x,z,r)||surAxe(x,z,r>.45?1.75:r+.72))return false;const a=nearestAxis(x,z,12,publicAxes);if(a&&a.dist<(a.w>3.2?a.w*.5+(r>.45?.75:r+.1):r>.45?1.75:r+.72))return false;return !gardenBlocked(x,z,r>.45?.5:r)&&!restrictedAccess(x,z,.3)&&!occupe(x,z,r+.12)&&!passagePoints.some(p=>hypot(p.x-x,p.z-z)<4)};
 function devanture([x,z,nx,nz,w,scene,nom,fam,st],n){
  const [ens,fond,encre,cadre,bas,mur,vit,arche,store,toile,toile2,porte,tables,parasols,coulParasol,plantes,saillie=0]=st;
  const u=nz,v=-nx,r=w/2,sol=[-r*.9,0,r*.9].map(t=>{const a=x+u*t+nx*.7,b=z+v*t+nz*.7;return walkSurface(a,b)??groundY(a,b)}).sort((a,b)=>a-b),y=sol[1],creux=min(-.12,sol[0]-y-.12);
  const at=(t,d,h)=>[x+u*t+nx*(d+saillie),y+h,z+v*t+nz*(d+saillie)],barre=(a,b,d,h,ep,k,c)=>beam(at(a,d,h),at(b,d,h),ep,k,c),mont=(t,d,h,k,ep,c)=>pole(at(t,d,h),k,ep,c);
  const g=lot(x,z),haut=2.72,H=3.36,f=.06;
  const salle=mesures.commerces.s?.[n]||vraies.salleType(scene,n),repere={at:(t,d,h)=>at(t-r,d,h),u,v,w,haut:2.72,n,scene,salle},verre=(a,b,h0,h1,d=.105)=>vraies.pan(g.s,repere,[[a+r,h0,d],[b+r,h0,d],[b+r,h1,d],[a+r,h1,d]],scene==='vide'?2:0);
  const texte=(t,cx,cy,d,h,lmax,col,police=[...t].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%4)=>{const m=mot(t,police);if(!m)return;const l=min(lmax,h*m[4]),k=l/m[4];quad(g.e,at(cx-l/2,d,cy-k/2),at(cx+l/2,d,cy-k/2),at(cx+l/2,d,cy+k/2),at(cx-l/2,d,cy+k/2),m[0],m[1],m[2],m[3],teinte(col))};
  const vraie=mesures.commerces.v?.[n];
  if(vraie){ // façade décrite pièce par pièce d'après photos : t part du bord gauche
   const a0=(t,d,h)=>at(t-r,d,h),cote=(t,d0,d1,h0,h1,e,q,c)=>{for(const s of [-1,1]){const P=(d,h)=>{const [a,b,c]=a0(t,d,h);return [a+u*s*e,b,c+v*s*e]};quad(g.e,P(s<0?d0:d1,h0),P(s<0?d1:d0,h0),P(s<0?d1:d0,h1),P(s<0?d0:d1,h1),q[0],q[1],q[2],q[3],teinte(c))}};
   vraies.dessiner(vraie.p,vraie.s,{at:a0,w,y0:y,scene,n,u,v,creux,gv:g.s,gd:g.d,ombre,clair,libre:place,sol:(a,b)=>walkSurface(a,b)??groundY(a,b),occuper:(a,b,q)=>terraceObstacles.push([a,b,q]),
    parasolGene:(a,b)=>passageGare(a,b)||(mesures.objets||[]).some(o=>o[0]==='parasol'&&hypot(o[1]-a,o[2]-b)<2.2),
    texte:(t,cx,cy,d,h,l,c,f)=>texte(t,cx-r,cy,d,h,l,c,f),picto:(cx,cy,d,h,c)=>{const p=picto[PIC[scene]];if(p)quad(g.e,a0(cx-h/2,d,cy-h/2),a0(cx+h/2,d,cy-h/2),a0(cx+h/2,d,cy+h/2),a0(cx-h/2,d,cy+h/2),p[0],p[1],p[2],p[3],teinte(c))},
    texteCote:(t,x,dm,h,l,hm,c,f,e)=>{const m=mot(t,f);if(!m)return;const L=min(l,hm*m[4]),k=L/m[4];cote(x,dm-L/2,dm+L/2,h-k/2,h+k/2,e,m,c)},pictoCote:(x,dm,h,k,c,e)=>{const p=picto[PIC[scene]];if(p)cote(x,dm-k/2,dm+k/2,h-k/2,h+k/2,e,p,c)}});return
  }
  // Fond, seuil et pied du mur.
  barre(-r,r,.02,H/2,.09,H,mur);barre(-r,r,.05,creux/2+.04,.17,-creux+.1,'#a39d92');
  const large=['supermarche','auto','police','poste','hotel','banque','cinema','fitness'].includes(scene)&&w>4.6,garage=scene==='garage',lp=garage?min(3.2,w*.5):large?1.75:1.02,seuil=vit===0?.16:vit===1?.62:.95;
  const c0=porte===0?-r+f*2+lp/2:porte===2?r-f*2-lp/2:0,pa=c0-lp/2,pb=c0+lp/2,baies=[];
  for(const [a,b] of [[-r+f,pa-f/2],[pb+f/2,r-f]]){const l=b-a;if(l<.42)continue;const k=max(1,Math.round(l/(vit===2?1.25:2.35)));for(let j=0;j<k;j++)baies.push([a+l*j/k,a+l*(j+1)/k])}
  for(const [a,b] of baies){
   const m=vit===2?.16:.035;verre(a+m,b-m,seuil,haut-.1);
   if(vit===2){barre(a,a+m,.1,(seuil+haut)/2,.09,haut-seuil,mur);barre(b-m,b,.1,(seuil+haut)/2,.09,haut-seuil,mur)}
   barre(a,b,.12,seuil/2,.13,seuil,bas);barre(a,b,.17,seuil,.17,.055,cadre);barre(a+m,b-m,.125,haut-.09,.06,.06,cadre);
   for(const t of [a+m,b-m])mont(t,.125,seuil,haut-.1-seuil,.055,cadre);
   if(b-a>1.9&&vit!==2)barre(a+m,b-m,.12,haut-.52,.03,.035,cadre)
  }
  // Porte vitrée, poignée, imposte ; porte sectionnelle pour un garage.
  if(garage){for(let j=0;j<5;j++){barre(pa,pb,.1,.27+j*.5,.07,.47,'#d7d9d8');barre(pa,pb,.1,.52+j*.5,.05,.03,'#a7adad')}for(let j=0;j<4;j++)barre(pa+.12+j*(lp-.1)/4,pa+(j+1)*(lp-.1)/4,.15,1.78,.03,.3,'#33434b')}
  else{verre(pa+.06,pb-.06,.12,2.16);verre(pa+.06,pb-.06,2.24,haut-.1);for(const t of large?[pa+.03,c0,pb-.03]:[pa+.03,pb-.03])mont(t,.13,.02,haut-.1,.07,cadre);for(const h of [.07,2.2,haut-.07])barre(pa,pb,.13,h,.07,.09,cadre);for(const t of large?[c0-.12,c0+.12]:[porte===2?pa+.17:pb-.17])mont(t,.2,.86,.62,.032,'#c9cccb')}
  barre(pa-.05,pb+.05,.3,.015,.5,.05,'#b3ada1');
  // Arcs surbaissés en pierre des rez-de-chaussée anciens.
  if(arche)for(const [a,b] of [...baies,[pa,pb]]){const m=(a+b)/2,l=(b-a)/2,A=q=>at(m-cos(q)*l,.215,2.06+sin(q)*.6);for(let q=0;q<10;q++){const P=A(q*pi/10),Q=A((q+1)*pi/10),X=s=>at(m-cos(s*pi/10)*l,.215,haut+.02);face(P,Q,X(q+1),X(q),mur);beam(P,Q,.1,.09,ombre(mur,.86))}}
  for(const t of [-r+f/2,r-f/2])mont(t,.12,creux,H-creux,f*2.1,arche||vit===2?ombre(mur,.95):cadre);
  // Enseigne : bandeau peint, lettres sur le mur, ou texte sur la toile.
  const hy=3.03,hb=.5;
  if(ens===0){barre(-r,r,.13,hy,.2,hb,fond);barre(-r,r,.2,hy+hb/2,.27,.05,ombre(fond,.7));barre(-r,r,.2,hy-hb/2,.24,.035,ombre(fond,.8));if(nom)texte(nom,0,hy,.238,.37,w-.35,encre)}
  else{barre(-r,r,.07,hy,.12,hb,mur);barre(-r,r,.14,H,.2,.07,ombre(mur,.88));if(nom&&ens===1)texte(nom,0,hy,.15,.35,w-.35,encre)}
  if(ens===3&&nom&&w>1.4){const t=porte===2?pa-.3:pb+.3,k=abs(t)<r-.2?t:c0;barre(k-.19,k+.19,.2,1.56,.03,.24,'#d8d3c4');texte(nom,k,1.56,.222,.06,.34,'#23282c',0)}
  // Store à projection, uni ou rayé, avec lambrequin.
  if(store){
   const d=1.18,h0=2.78,h1=2.36,k=store===2?max(4,Math.round(w/.42)):1;
   for(let j=0;j<k;j++){const a=-r+.08+(w-.16)*j/k,b=-r+.08+(w-.16)*(j+1)/k,c=j%2?toile2:toile;face(at(a,.24,h0),at(b,.24,h0),at(b,d,h1),at(a,d,h1),c);barre(a,b,d,h1-.1,.025,.22,ombre(c,.93))}
   barre(-r+.08,r-.08,d,h1+.01,.05,.05,'#8b9092');for(const t of [-r+.12,r-.12])beam(at(t,.2,2.2),at(t,d,h1),.035,.035,'#7d8385');
   if(nom&&ens===2)texte(nom,0,h1-.1,d+.018,.17,w-.4,clair(toile)>140?(clair(encre)<150?encre:'#3a2f2a'):(clair(encre)>130?encre:'#ffffff'))
  }
  // Enseigne drapeau, croix de pharmacie, mât de barbier, caisson de police.
  const t=porte===0?r-.22:-r+.22,p=picto[PIC[scene]];
  if(scene==='pharmacie'){const L=[[.26,.8],[.8,.26]];for(const [a,b] of L){beam(at(t,.62-a/2,3.02),at(t,.62+a/2,3.02),.1,b,'#28d267')}beam(at(t,.1,3.02),at(t,.3,3.02),.04,.04,'#8b9092')}
  else if(scene==='barbier'){for(let j=0;j<9;j++)mont(t,.3,1.62+j*.1,.1,.15,['#c23a34','#f4f1ea','#2f5b9a'][j%3]);mont(t,.3,1.56,.06,.19,'#c9ccca');mont(t,.3,2.52,.06,.19,'#c9ccca')}
  else if(fam!=='s'||['poste','police','banque'].includes(scene)){if((n*7)%3||fam==='r'||fam==='s'){
   const q=scene==='poste'?'#f5c800':scene==='police'?'#1f3f8a':ens===1||fond===mur?(clair(encre)>170?'#3a4247':encre):fond,o=clair(q)>150?'#22262a':'#ffffff',Y=saillie?3.2:3.06,P=(d,h,s)=>{const [a,b,c]=at(t,d,Y+h);return [a+u*s*.043,b,c+v*s*.043]};
   beam(at(t,.3,Y),at(t,.8,Y),.07,.5,q);beam(at(t,.08,Y+.17),at(t,.34,Y+.17),.035,.035,'#3a3f41');
   if(p)for(const s of [-1,1])quad(g.e,P(s<0?.34:.76,-.2,s),P(s<0?.76:.34,-.2,s),P(s<0?.76:.34,.2,s),P(s<0?.34:.76,.2,s),p[0],p[1],p[2],p[3],teinte(o))
  }}
  if(plantes)for(const s of [-1,1]){const q=s<0?-r+.3:r-.3;if(abs(q-c0)<lp/2+.25)continue;const [a,,b]=at(q,.5,0);if(occupe(a,b,.2)||passageGare(a,b)||surAxe(a,b,.8))continue;mont(q,.5,-.04,.42,.36,'#5a5f5e');for(let j=0;j<4;j++)mont(q,.5,.36+j*.15,.2,.4-.07*j,j%2?'#48683c':'#3b5a33');terraceObstacles.push([a,b,.2])}
  if(tables)terrasses.push([at,r,c0,lp,tables,parasols,coulParasol,scene,n])
 }
 // Maisons relevées au mètre (src/maisonsRue.js) : étages, puis rez avec ses vraies ouvertures. Leurs commerces ne sont plus dessinés à part.
 for(const q of maisonsRue){
  const {at:at0,w,y0,creux,u,v}=dessinerMaisonRue(q),at=q.recul?(t,d,h)=>at0(t,d-q.recul,h):at0;q.apres?.({at:at0,w,y0,creux});if(!q.rez)continue;
  const m=at(w/2,0,0),g=lot(m[0],m[2]),n=Math.round(q.a*7)+(q.c==='lac'?0:3);
  const lettre=(t,cx,cy,d,h,lmax,col,f=0)=>{const e=mot(t,f);if(!e)return;const l=min(lmax,h*e[4]),z=l/e[4];quad(g.e,at(cx-l/2,d,cy-z/2),at(cx+l/2,d,cy-z/2),at(cx+l/2,d,cy+z/2),at(cx-l/2,d,cy+z/2),e[0],e[1],e[2],e[3],teinte(col))};
  const flanc=(t,d0,d1,h0,h1,e,p,c)=>{for(const s of [-1,1]){const P=(d,h)=>{const [a,b,z]=at(t,d,h);return [a+u*s*e,b,z+v*s*e]};quad(g.e,P(s<0?d0:d1,h0),P(s<0?d1:d0,h0),P(s<0?d1:d0,h1),P(s<0?d0:d1,h1),p[0],p[1],p[2],p[3],teinte(c))}};
  // Une maison peut abriter plusieurs commerces : chacun a sa salle et sa portion de mur.
  for(const [a,b,scene,pieces] of q.rez){
   const l=b-a,A=(t,d,h)=>at(t+a-q.a,d,h);
   vraies.dessiner(pieces,vraies.salleType(scene,n+Math.round(a)),{at:A,w:l,y0,scene,n:n+Math.round(a),u,v,creux,gv:g.s,gd:g.d,ombre,clair,libre:place,sol:(x,z)=>walkSurface(x,z)??groundY(x,z),occuper:(x,z,r)=>terraceObstacles.push([x,z,r]),
    // Ne pas recouvrir les trois toiles jaunes du marché (inventaire de 2026)
    // par les grandes toiles bleues de la vue de rue de 2023.
    parasolGene:(x,z)=>hypot(x-189.4,z+363)<4.53,texte:(t,cx,cy,d,h,L,c,f)=>lettre(t,cx+a-q.a,cy,d,h,L,c,f),
    picto:(cx,cy,d,h,c)=>{const p=picto[PIC[scene]];if(p)quad(g.e,A(cx-h/2,d,cy-h/2),A(cx+h/2,d,cy-h/2),A(cx+h/2,d,cy+h/2),A(cx-h/2,d,cy+h/2),p[0],p[1],p[2],p[3],teinte(c))},
    texteCote:(t,x,dm,h,L,hm,c,f,e)=>{const p=mot(t,f);if(!p)return;const r=min(L,hm*p[4]),z=r/p[4];flanc(x+a-q.a,dm-r/2,dm+r/2,h-z/2,h+z/2,e,p,c)},pictoCote:(x,dm,h,z,c,e)=>{const p=picto[PIC[scene]];if(p)flanc(x+a-q.a,dm-z/2,dm+z/2,h-z/2,h+z/2,e,p,c)}})
  }
 }
 mesures.commerces.d.forEach((e,n)=>{if(!maisonDevant(e[0],e[1],e[2],e[3]))devanture(e,n)});
 // Terrasses dessinées au sol sur la carte publique : [x, z, nx, nz, meubles], t le long de n tourné, d vers n.
 for(const [x,z,nx,nz,P] of mesures.commerces.terrasses||[]){
  const u=nz,v=-nx,y=walkSurface(x,z)??groundY(x,z),g=lot(x,z),pres=(a,b,q)=>{if(passageGare(a,b)||surVoieRue(a,b,q)||reculMurRue(a,b)<q+.35||surAxe(a,b,q>.45?1.05:q+.5))return false;const e=nearestAxis(a,b,12,publicAxes);return !(e&&e.w>3.2&&e.dist<e.w*.5+q)&&!occupe(a,b,q+.1)&&!passagePoints.some(p=>hypot(p.x-a,p.z-b)<3)};
  vraies.dessiner(P,{},{mobilier:true,at:(t,d,h)=>[x+u*t+nx*d,y+h,z+v*t+nz*d],w:1,y0:y,scene:'cafe',n:0,u,v,creux:-.1,gv:g.s,gd:g.d,ombre,clair,libre:pres,sol:(a,b)=>walkSurface(a,b)??groundY(a,b),occuper:(a,b,q)=>terraceObstacles.push([a,b,q]),
   parasolGene:(a,b)=>passageGare(a,b)||(mesures.objets||[]).some(o=>o[0]==='parasol'&&hypot(o[1]-a,o[2]-b)<2.4),texte(){},picto(){},texteCote(){},pictoCote(){}})
 }
 // Angle de la rue de la Gare. Deux toiles rouges sur la plateforme en
 // éventail (SWISSIMAGE 2026). Les hauteurs et les chaises sont estimées.
 {
  const x=-48,z=-263,u=cos(-.136),v=sin(-.136),y=groundY(x,z),g=lot(x,z);
  const at=(t,s,h)=>[x+t*u-s*v,y+h,z+t*v+s*u];
  const salon=[];
  for(const t of [-1.56,3.74]){
   salon.push(['parasol',t,0,0,2.74,-1.62,2.94,'#c53331','#d94740',null,1,0,'carre']);
   const [a,,b]=at(t,-1.62,0);
   terraceObstacles.push([a,b,.135])
  }
  for(const [t,s] of [[-2.19,.12],[-1.54,2.08],[.66,-1.66],[.71,.35],[2.72,.42],[4.47,-.27]]){
   salon.push(['table',t,0,0,0,s,0,'#f1eadd','#4c4642','#323436',2,0,'ronde','bois'])
  }
  const sol=(a,b)=>walkSurface(a,b)??groundY(a,b);
  vraies.dessiner(salon,{},{mobilier:true,at,w:1,y0:y,scene:'cafe',n:0,u,v,creux:-.1,gv:g.s,gd:g.d,ombre,clair,
   libre:(a,b,q)=>walkSurface(a,b)!==null&&!occupe(a,b,q+.08)&&!gardenBlocked(a,b,q)&&!restrictedAccess(a,b,.2),
   sol,occuper:(a,b,q)=>terraceObstacles.push([a,b,q]),parasolGene:()=>false,texte(){},picto(){},texteCote(){},pictoCote(){}})
 }
 // Passage de la Couronne. Un parasol bleu entre les rangées de tables,
 // un passage libre devant la porte et aucune collision pour la toile.
 {
  const u=cos(.5937),v=sin(.5937),x=-33.39,z=-233.88,y=groundY(x,z),g=lot(x,z);
  const at=(t,d,h)=>[x+t*u-d*v,y+h,z+t*v+d*u];
  const objets=[['parasol',9.96,0,0,2.83,-2.71,3.41,'#36689d','#315684',null,1,0,'carre']];
  for(const t of [4.93,7.48,9.96,12.44,15.06])for(const d of [-3.84,-1.46]){
   if(t===4.93&&d===-1.46)continue;
   objets.push(['table',t,0,0,0,d,0,'#ba946a','#644832','#353336',2,0,'carree','bois'])
  }
  const occuper=(x,z,q)=>terraceObstacles.push([x,z,q]);
  const [px,,pz]=at(9.96,-2.71,0);occuper(px,pz,.115);
  vraies.dessiner(objets,{},{mobilier:true,at,w:1,y0:y,scene:'cafe',n:0,u,v,creux:-.1,gv:g.s,gd:g.d,ombre,clair,
   libre:(a,b,q)=>!occupe(a,b,q+.02)&&!passagePoints.some(p=>hypot(p.x-a,p.z-b)<3.1),
   sol:(a,b)=>walkSurface(a,b)??groundY(a,b),occuper,parasolGene:()=>false,texte(){},picto(){},texteCote(){},pictoCote(){}})
 }
 // La maison réelle au-dessus et autour de la devanture : [x, z, nx, nz, t0, t1, haut du mur, avancée, relevé].
 // Toutes les maisons partagent une planche : une case par rez et par étage, l'étage répété en hauteur.
 if(mesures.commerces.etages?.length){
  const PW=4096,PH=4096,pl=canvas(PW,PH),pc=pl.getContext('2d'),zones=new Map();let px=0,py=0,ligne=0;
  const ranger=im=>{if(px+im.width+8>PW){px=0;py+=ligne+8;ligne=0}if(py+im.height+8>PH)return null;const q=[px+4,py+4,im.width,im.height];pc.drawImage(im,q[0]-3,q[1]-3,im.width+6,im.height+6);pc.drawImage(im,q[0],q[1]);px+=im.width+8;ligne=max(ligne,im.height);return [q[0]/PW,1-(q[1]+q[3])/PH,(q[0]+q[2])/PW,1-q[1]/PH]};
  for(const [x,z,nx,nz,t0,t1,haut,av,e] of mesures.commerces.etages){if(maisonDevant(x,z,nx,nz))continue; // maison relevée au mètre
   const sol=min(...[t0,(t0+t1)/2,t1].map(t=>groundY(x+nz*t+nx*.7,z-nx*t+nz*.7))),w=t1-t0,H=haut-sol-3.4;if(H<2.2)continue;
   const k=max(1,Math.round(H/clamp(e.etage||3.1,2.6,4))),f=immeuble(e,w,H/k),A=ranger(facadeReelle('',f,60)),B=ranger(facadeReelle('',f.rez,36));if(!A||!B)continue;
   const cle=Math.floor(x/120)+'/'+Math.floor(z/120);if(!zones.has(cle))zones.set(cle,{p:[],uv:[],c:[]});const g=zones.get(cle),P=(t,y)=>[x+nz*t+nx*(.028+av),y,z-nx*t+nz*(.028+av)];
   const pan=(a,b,q)=>{for(const [t,y,u,v] of [[t0,a,0,1],[t1,a,2,1],[t1,b,2,3],[t0,a,0,1],[t1,b,2,3],[t0,b,0,3]]){g.p.push(...P(t,y));g.uv.push(q[u],q[v]);const o=clamp(.86+(y-sol)*.03,.84,1);g.c.push(o,o,o)}};
   pan(sol-.25,sol+3.4,B);for(let j=0;j<k;j++)pan(sol+3.4+j*H/k,sol+3.4+(j+1)*H/k,A)
  }
  const t=new T.CanvasTexture(pl);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const mat=new T.MeshPhongMaterial({map:t,vertexColors:true,side:T.DoubleSide,shininess:10,specular:0x0c1014});
  for(const g of zones.values()){const m=displayBlock(buffer(g),mat);m.name='Maisons';m.castShadow=false}
 }

 // Terrasses : tables le long de la vitrine, seulement où le trottoir ou la place le permet.
 // Terrasse du 55 rue des Fossés. Interprétation du mobilier de la vue
 // ancienne du passage voisin. Même encombrement et même accès à la porte.
 function salonFosses(P){
  const acier='#282929',fil='#4c5251';
  pole(P(0,0,-.03),.755,.057,acier);
  for(const [r,h,ep] of [[.225,.035,.04],[.345,.74,.033]]){
   const bord=(a,y)=>P(r*cos(a),r*sin(a),y);
   for(let j=0;j<24;j++){
    const a=j*tau/24,b=(j+1)*tau/24;
    face(P(0,0,h),bord(a,h),bord(b,h),P(0,0,h),acier);
    face(bord(a,h),bord(b,h),bord(b,h-ep),bord(a,h-ep),fil)
   }
  }
  for(let i=-7;i<=7;i++){
   const t=i*.043,b=Math.sqrt(.325**2-t*t);
   beam(P(t,-b,.742),P(t,b,.742),.006,.003,fil)
  }
  for(const s of [-1,1]){
   const q=(t,b,y)=>P(s*(.66+t),b,y);
   for(const b of [-.17,.17]){
    for(const t of [-.16,.16])beam(q(t*1.18,b,-.02),q(t,b,.44),.022,.022,acier);
    beam(q(.16,b,.44),q(.24,b,.844),.025,.024,acier);
    beam(q(-.2,b,.435),q(.19,b,.435),.03,.027,acier)
   }
   beam(q(.24,-.175,.844),q(.24,.175,.844),.026,.025,acier);
   for(let j=-3;j<=3;j++)beam(q(.16,j*.045,.44),q(.24,j*.045,.84),.012,.012,fil);
   beam(q(-.195,0,.469),q(.188,0,.469),.389,.057,s>0?'#d17496':'#a9bc4b')
  }
 }
 const poses=(mesures.objets||[]).filter(o=>o[0]==='parasol');let nb=0;
 for(const [at,r,c0,lp,tables,parasols,col,scene,n] of terrasses){
  let k=0,abri=0;const bois=['#a9794c','#3b3f41','#8b5a38','#c9a26b'][n%4],pied='#2f3436',chaise=['#6d4a33','#2c3033','#a83a34','#b98a4f','#4d6a5a'][n%5];
  for(const d of [1.35,3.05])for(let t=-r+.75;t<=r-.7&&k<tables;t+=1.95){
   if(abs(t-c0)<lp/2+.62)continue;const [x,,z]=at(t,d,0);if(!libre(x,z)||!libre(...[at(t,d+.75,0)].map(q=>q[0]),at(t,d+.75,0)[2]))continue;
   const y=(walkSurface(x,z)??groundY(x,z)),dy=y-at(0,0,0)[1],P=(a,b,h)=>at(t+a,d+b,h+dy);
   const facade=mesures.commerces.d[n];
   if(scene==='bar'&&hypot(facade[0]-19.92,facade[1]+227.15)<.25)salonFosses(P);
   else{
    pole(P(0,0,-.03),.72,.06,pied);pole(P(0,0,-.03),.05,.42,pied);beam(P(-.34,0,.72),P(.34,0,.72),.66,.045,bois);
    for(const s of [-1,1]){beam(P(s*.66-.19,0,.45),P(s*.66+.19,0,.45),.38,.04,chaise);beam(P(s*.86,-.18,.68),P(s*.86,.18,.68),.035,.34,chaise);for(const a of [-.16,.16])for(const b of [-.16,.16])pole(P(s*.66+a,b,-.03),.47,.03,pied)}
   }
   terraceObstacles.push([x,z,.62]);k++;nb++;
   if(abri<parasols&&d>1.4&&!poses.some(o=>hypot(o[1]-x,o[2]-z)<5)){abri++;pole(P(0,.5,-.03),2.55,.05,'#8a8f8f');const C=P(0,.5,2.72);for(let j=0;j<8;j++){const a=j*tau/8,b=a+tau/8,q=(e,h)=>[C[0]+cos(e)*1.35,C[1]+h,C[2]+sin(e)*1.35];face(C,q(a,-.42),q(b,-.42),C,j%2?ombre(col,.9):col)}}
  }
 }
 const hauteur=(x,z)=>max(groundY(x,z),level(x,z)); // une dalle ou un quai compte comme sol
 // Boîtes aux lettres, boîtes à livres, automates… : mesures.commerces.rue = [type, x, z, angle, variante]
 const boite=(x,z,a,l,p,h0,h1,c,dx=0,dz=0)=>{const y=hauteur(x,z),X=x+cos(a)*dx-sin(a)*dz,Z=z+sin(a)*dx+cos(a)*dz;beam([X-cos(a)*l/2,y+(h0+h1)/2,Z-sin(a)*l/2],[X+cos(a)*l/2,y+(h0+h1)/2,Z+sin(a)*l/2],p,h1-h0,c)};
 const plaque=(x,z,a,t,h,k,lmax,d,col,dx=0)=>{const m=mot(t,0);if(!m)return;const g=lot(x,z),y=hauteur(x,z),l=min(lmax,k*m[4]),e=l/m[4],P=(s,q)=>[x+cos(a)*(s+dx)-sin(a)*d,y+h+q,z+sin(a)*(s+dx)+cos(a)*d];quad(g.e,P(-l/2,-e/2),P(l/2,-e/2),P(l/2,e/2),P(-l/2,e/2),m[0],m[1],m[2],m[3],teinte(col))};
 const image=(x,z,a,scene,l,h0,h1,d,dx=0)=>{const i=VITRINES.indexOf(scene),g=lot(x,z),y=hauteur(x,z),P=(s,h)=>[x+cos(a)*(s+dx)-sin(a)*d,y+h,z+sin(a)*(s+dx)+cos(a)*d];quad(g.v,P(-l/2,h0),P(l/2,h0),P(l/2,h1),P(-l/2,h1),...vitrinesPlanche.uv(i,scene==='glaces'?0:.3,scene==='glaces'?.12:.42),...vitrinesPlanche.uv(i,scene==='glaces'?.55:.62,.88))};
 const RUE={
  // Boîte jaune sur pied, fente et plaquette des levées.
  lettres(x,z,a){boite(x,z,a,.1,.1,0,.8,'#6d7375');boite(x,z,a,.46,.34,.78,1.42,'#f5c800');boite(x,z,a,.5,.38,1.42,1.47,'#d9ae00');boite(x,z,a,.32,.012,1.26,1.31,'#1f2122',0,.176);boite(x,z,a,.26,.012,.95,1.13,'#f7f5ee',0,.176);plaque(x,z,a,'LETTRES',1.19,.075,.36,.18,'#22262a');terraceObstacles.push([x,z,.24])},
  // Ancienne cabine vitrée remplie de livres.
  cabine(x,z,a){boite(x,z,a,1,1,-.05,.09,'#8d9294');boite(x,z,a,1.04,1.04,2.2,2.42,'#2f6d62');for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])boite(x,z,a,.07,.07,.05,2.22,'#2f6d62',i*.45,j*.45);boite(x,z,a,.86,.03,.1,2.2,'#6f5236',0,-.42);for(let j=0;j<5;j++){const h=.28+j*.38;boite(x,z,a,.86,.26,h,h+.03,'#8a6a48',0,-.3);for(let i=0;i<13;i++)boite(x,z,a,.05,.17,h+.03,h+.2+(i*7%5)*.022,['#a13b35','#2c5b7e','#d8a63f','#3f7a5c','#e8dfca','#6b4774'][(i*5+j)%6],-.38+i*.063,-.3)}for(const s of [-1,1])boite(x,z,a,.012,.8,.95,.99,'#2f6d62',s*.46,0);plaque(x,z,a,'LIVRES',2.31,.15,.8,.525,'#ffffff');terraceObstacles.push([x,z,.62])},
  // Petite armoire en bois sur pied, toit à deux pans.
  armoire(x,z,a){boite(x,z,a,.12,.12,-.05,.82,'#6b4d33');boite(x,z,a,.92,.04,.8,1.62,'#8a623d',0,-.18);for(const s of [-1,1])boite(x,z,a,.04,.4,.8,1.62,'#96693f',s*.46,0);for(const h of [.8,1.2,1.6])boite(x,z,a,.92,.4,h,h+.035,'#96693f');for(let j=0;j<2;j++)for(let i=0;i<13;i++)boite(x,z,a,.052,.17,.835+j*.4,1.02+j*.4+(i*7%5)*.022,['#a13b35','#2c5b7e','#d8a63f','#3f7a5c','#e8dfca','#6b4774'][(i*5+j)%6],-.39+i*.065,-.04);const y=hauteur(x,z),P=(s,d,h)=>[x+cos(a)*s-sin(a)*d,y+h,z+sin(a)*s+cos(a)*d];face(P(-.56,.3,1.62),P(.56,.3,1.62),P(.56,0,1.9),P(-.56,0,1.9),'#7d3f34');face(P(.56,-.3,1.62),P(-.56,-.3,1.62),P(-.56,0,1.9),P(.56,0,1.9),'#6d352c');plaque(x,z,a,'LIVRES',1.17,.07,.5,.21,'#f4ead2');terraceObstacles.push([x,z,.42])},
  bancomat(x,z,a){boite(x,z,a,.74,.12,.55,1.95,'#c4c9ca');boite(x,z,a,.8,.16,1.95,2.2,'#2b5f8f');boite(x,z,a,.4,.02,1.28,1.6,'#17334a',0,.07);boite(x,z,a,.44,.16,.98,1.02,'#8d9496',0,.08);for(let i=0;i<4;i++)for(let j=0;j<3;j++)boite(x,z,a,.035,.02,1.05+j*.045,1.08+j*.045,'#f2f3f2',-.07+i*.05,.075);plaque(x,z,a,'BANCOMAT',2.075,.14,.72,.085,'#ffffff')},
  automate(x,z,a){boite(x,z,a,.95,.82,0,1.88,'#b7322d');image(x,z,a,'supermarche',.6,.55,1.68,.415,-.13);boite(x,z,a,.16,.02,1.1,1.5,'#22272a',.34,.415);boite(x,z,a,.56,.02,.22,.4,'#17191b',-.12,.415);terraceObstacles.push([x,z,.55])},
  billets(x,z,a){boite(x,z,a,.62,.42,0,1.72,'#c9312b');boite(x,z,a,.44,.02,1.12,1.46,'#18384f',0,.215);boite(x,z,a,.44,.02,.62,.76,'#1c1f21',0,.215);boite(x,z,a,.62,.44,1.72,1.94,'#1f3f73');plaque(x,z,a,'BILLETS',1.83,.13,.54,.226,'#ffffff');terraceObstacles.push([x,z,.36])},
  horodateur(x,z,a){boite(x,z,a,.3,.24,0,1.42,'#3c5a78');boite(x,z,a,.2,.02,1.05,1.24,'#b9d0d8',0,.125);boite(x,z,a,.36,.05,1.5,1.86,'#1d4f9c');boite(x,z,a,.05,.05,1.4,1.5,'#777d80');plaque(x,z,a,'P',1.68,.3,.3,.03,'#ffffff');terraceObstacles.push([x,z,.2])},
  journaux(x,z,a){boite(x,z,a,.05,.05,0,.62,'#777d80');boite(x,z,a,.44,.34,.6,1.12,'#e07b26');boite(x,z,a,.36,.02,.72,1,'#efeadd',0,.176);plaque(x,z,a,'JOURNAUX',1.06,.06,.38,.18,'#ffffff');terraceObstacles.push([x,z,.24])},
  sacs(x,z,a){boite(x,z,a,.06,.06,0,1.4,'#59605f');boite(x,z,a,.26,.17,.92,1.4,'#3f7a48');boite(x,z,a,.16,.012,1.2,1.32,'#f4f4ee',0,.09)},
  photomaton(x,z,a){boite(x,z,a,1.55,.78,0,1.98,'#d8dcdd');image(x,z,a,'photo',.6,.9,1.72,.396,.38);boite(x,z,a,.62,.02,.75,1.9,'#8a2f3b',-.38,.395);plaque(x,z,a,'PHOTOS',1.84,.14,.66,.4,'#1f4f7a',.38);terraceObstacles.push([x,z,.72])},
  colis(x,z,a){for(let i=0;i<6;i++){boite(x,z,a,.6,.68,0,2.02,i%2?'#e9e7df':'#f5c800',-1.52+i*.61);for(let j=0;j<5;j++)boite(x,z,a,.52,.014,.08+j*.385,.42+j*.385,i===2&&j===3?'#22303a':'#d9d7cd',-1.52+i*.61,.345)}boite(x,z,a,3.75,.92,2.05,2.15,'#6d7577');plaque(x,z,a,'COLIS 24 H',1.93,.12,1.3,.36,'#22262a');for(const t of [-1.3,0,1.3])terraceObstacles.push([x+cos(a)*t,z+sin(a)*t,.52])},
  consignes(x,z,a){for(let i=0;i<5;i++){boite(x,z,a,.5,.76,0,1.96,'#4a6a86',-1.04+i*.52);for(let j=0;j<4;j++)boite(x,z,a,.44,.014,.08+j*.46,.5+j*.46,'#dfe3e4',-1.04+i*.52,.385)}plaque(x,z,a,'CONSIGNES',1.9,.1,1.2,.4,'#ffffff');for(const t of [-.8,0,.8])terraceObstacles.push([x+cos(a)*t,z+sin(a)*t,.48])},
  // Panneau d'un service public, sur deux pieds près de l'entrée.
  panneau(x,z,a,v){const l=clamp(.32+v.length*.105,1,2.6);for(const s of [-1,1])boite(x,z,a,.06,.06,0,1.95,'#6d7577',s*(l/2-.12),-.03);boite(x,z,a,l,.05,1.5,1.95,'#24485f');plaque(x,z,a,v,1.725,.2,l-.16,.032,'#ffffff');terraceObstacles.push([x,z,.35])},
  // Panneau d'entrée d'une galerie : la liste de ses commerces.
  annuaire(x,z,a,v){const n=v.length,h=.34+n*.135;for(const t of [-.55,.55])boite(x,z,a,.06,.06,0,2.35,'#6d7577',t,-.05);terraceObstacles.push([x,z,.6]);boite(x,z,a,1.24,.07,2.35-h,2.35,'#2f3a40');boite(x,z,a,1.24,.075,2.11,2.35,'#1f5f73');plaque(x,z,a,'COMMERCES',2.23,.15,1.05,.045,'#ffffff');v.forEach((t,i)=>plaque(x,z,a,t,2.03-i*.135,.1,1.1,.042,'#f2efe6'))},
  taxi(x,z,a){boite(x,z,a,.06,.06,0,2.5,'#6d7375');boite(x,z,a,.7,.06,2.15,2.5,'#1d4f9c');plaque(x,z,a,'TAXI',2.325,.24,.6,.035,'#ffffff');terraceObstacles.push([x,z,.12])},
  // Pavillon de glaces ou de crêpes, avec comptoir ouvert.
  kiosque(x,z,a,v){boite(x,z,a,2.7,1.9,0,.95,'#e9dfc6');for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])boite(x,z,a,.1,.1,.9,2.35,'#8a6a48',i*1.28,j*.88);boite(x,z,a,2.6,.06,.95,2.35,'#d9c9a4',0,-.9);image(x,z,a,v==='GLACES'?'glaces':v==='BUVETTE'?'bar':'cafe',2.4,1,2.3,.6);boite(x,z,a,2.8,.42,.93,.99,'#a8763f',0,1.02);boite(x,z,a,3.1,2.4,2.35,2.72,'#c8505a');plaque(x,z,a,v||'GLACES',2.535,.27,2.4,1.215,'#ffffff');for(const [i,j] of [[-.8,0],[0,0],[.8,0]])terraceObstacles.push([x+cos(a)*i,z+sin(a)*i,.98])},
  wc(x,z,a){boite(x,z,a,.5,.04,2.05,2.42,'#1d4f9c');plaque(x,z,a,'WC',2.235,.26,.44,.026,'#ffffff');boite(x,z,a,.05,.05,0,2.1,'#7d8385');terraceObstacles.push([x,z,.1])}
 };
 for(const [type,x,z,a,v] of mesures.commerces.rue||[])RUE[type]?.(x,z,a,v);
 const ct=new T.CanvasTexture(E);ct.colorSpace=T.SRGBColorSpace;ct.anisotropy=8;
 const em=new T.MeshBasicMaterial({map:ct,vertexColors:true,alphaTest:.32,toneMapped:false,side:T.DoubleSide});
 for(const g of lots.values()){
  for(const [q,m,nom] of [[g.v,vitrinesPlanche.mat,'Vitrine'],[g.e,em,'Enseigne']])if(q.p.length){const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(q.p,3));b.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2));if(q.c)b.setAttribute('color',new T.Float32BufferAttribute(q.c,3));const o=displayBlock(b,m);o.name=nom;o.castShadow=o.receiveShadow=false}
  if(g.d.p.length){const o=displayBlock(buffer(g.d),streetMat);o.name='Détails';o.castShadow=false}
  if(g.s.p.length){const o=displayBlock(vraies.geometrie(g.s),vraies.salleMat);o.name='Salle';o.castShadow=o.receiveShadow=false}
 }
 for(const [k,g] of pieces){const o=displayBlock(buffer(g),streetMat);o.name='Devantures';pieces.delete(k)}
 mesures.commerces.tables=nb;
}
