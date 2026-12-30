// Vraies devantures : chaque façade est décrite pièce par pièce d'après des photos regardées (usine/vraies.py), jamais copiée.
// Repère d'une devanture : t en mètres depuis le bord gauche vu de la rue, y au-dessus du trottoir, d vers la rue.
// Pièce : [type, t0, t1, y0, y1, d0, d1, c1, c2, c3, n, m, style, texte]
const vraies=(()=>{
 // Vitre qui montre une salle en profondeur : murs, sol, plafond, fond dessiné et mobilier sur deux plans, sans géométrie.
 const salleMat=new T.MeshBasicMaterial({map:vitrinesPlanche.mat.map,toneMapped:false});
 salleMat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 aP,aAxe;attribute vec4 aSalle,aFond;attribute vec3 aMur,aSol,aTable,aSiege;attribute vec3 aGenre;varying vec2 vP;varying vec3 vVers;flat varying vec4 vSalle,vFond;flat varying vec3 vMur,vSol,vTable,vSiege,vGenre;\n'+s.vertexShader
   .replace('#include <fog_vertex>','#include <fog_vertex>\n vP=aP;vSalle=aSalle;vFond=aFond;vMur=aMur;vSol=aSol;vTable=aTable;vSiege=aSiege;vGenre=aGenre;vec3 q=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;vVers=vec3(dot(q.xz,aAxe),q.y,dot(q.xz,vec2(aAxe.y,-aAxe.x)));');
  s.fragmentShader=`varying vec2 vP;varying vec3 vVers;flat varying vec4 vSalle,vFond;flat varying vec3 vMur,vSol,vTable,vSiege,vGenre;
float hz(float n){return fract(sin(n*127.1+vGenre.z*31.7)*43758.5453);}
float bte(vec2 p,float a,float b,float c,float d){return step(a,p.x)*step(p.x,b)*step(c,p.y)*step(p.y,d);}
vec4 meuble(vec2 p,float rang){
 float g=vGenre.x;if(g<.5)return vec4(0.);
 float pas=g<1.5?2.05:g<2.5?.78:g<3.5?1.5:g<4.5?1.7:g<5.5?1.65:g<6.5?3.4:1.6,k=p.x/pas+rang*.37+hz(rang)*.5,i=floor(k);vec2 q=vec2((fract(k)-.5)*pas,p.y);float a=abs(q.x);vec3 pied=vec3(.02);
 if(g<1.5){ // tables et chaises, suspension au-dessus
  if(bte(vec2(a,q.y),0.,.4,.71,.755)>.5)return vec4(vTable,1.);
  if(bte(vec2(a,q.y),.1,.13,.755,.88)>.5)return vec4(.75,.78,.78,1.);
  if(bte(vec2(a,q.y),0.,.028,0.,.71)+bte(vec2(a,q.y),0.,.24,0.,.03)>.5)return vec4(pied,1.);
  float s=a-.68;if(bte(vec2(s,q.y),-.2,.2,.43,.48)+bte(vec2(s,q.y),.16,.21,.45,.88)>.5)return vec4(vSiege,1.);
  if(bte(vec2(abs(s),q.y),.155,.185,0.,.43)>.5)return vec4(vSiege*.55,1.);
  float w=q.y-2.02;if(w>0.&&w<.2&&a<.19-w*.6)return vec4(1.,.78,.42,1.);if(w>0.&&a<.008)return vec4(pied,1.);
 }else if(g<2.5){ // comptoir et tabourets hauts
  if(rang>.5&&bte(p,-99.,99.,1.02,1.09)>.5)return vec4(vTable,1.);
  if(rang>.5&&p.y<1.02)return vec4(vTable*(.42+.12*step(.5,fract(p.x*2.2))),1.);
  if(rang<.5){if(bte(vec2(a,q.y),0.,.18,.7,.77)>.5)return vec4(vSiege,1.);if(bte(vec2(a,q.y),0.,.022,0.,.7)+bte(vec2(a,q.y),0.,.19,0.,.025)>.5)return vec4(.22,.23,.24,1.);}
  float w=q.y-1.95;if(rang>.5&&w>0.&&w<.17&&a<.12)return vec4(1.,.74,.36,1.);
 }else if(g<3.5){ // portants de vêtements
  if(bte(vec2(a,q.y),0.,.6,1.44,1.465)+bte(vec2(a,q.y),.57,.6,0.,1.46)>.5)return vec4(.3,.31,.32,1.);
  float v=floor((q.x+.55)/.085);if(a<.55&&q.y<1.42&&q.y>.62-.3*hz(v+i*17.)&&fract((q.x+.55)/.085)>.1){float t=hz(v*3.1+i*5.);return vec4(mix(vSiege,vTable,step(.5,t))*(.55+.75*hz(v+9.+i)),1.);}
 }else if(g<4.5){ // rayonnages garnis
  if(rang<.5){if(hz(i*3.)<.5)return vec4(0.);if(a<.5&&q.y<.62)return vec4(q.y>.57?vTable*1.15:vTable*.62,1.);if(a<.46&&q.y<1.05){float v=floor((q.x+.46)/.13);if(q.y<.62+.36*hz(v+i*7.)&&fract((q.x+.46)/.13)>.24)return vec4(mix(vSiege,vec3(.8,.76,.68),hz(v*2.+i))*(.6+.4*hz(v)),1.);}return vec4(0.);}
  if(a<.72&&q.y<1.5){float r=fract(q.y/.36),l=floor(q.y/.36),v=floor((q.x+.72)/.11);if(r<.07)return vec4(vTable,1.);if(r<.45+.45*hz(v+l*13.+i*7.)&&fract((q.x+.72)/.11)>.08){float t=hz(v*1.7+l*5.3+i*11.);vec3 p2=mix(vec3(.78,.75,.68),.5+.5*cos(6.2831*(t+vec3(0.,.33,.67))),.38);return vec4(mix(p2,vSiege,step(.72,hz(l*3.+i*7.+floor(v/3.))))*(.4+.42*hz(v*4.1+l)),1.);}return vec4(vTable*.3,1.);}
 }else if(g<5.5){ // fauteuils et miroirs
  if(rang>.5&&bte(vec2(a,q.y),0.,.36,.95,1.95)>.5)return vec4(a>.32||q.y<.99||q.y>1.91?vTable:vec3(.56,.62,.64),1.);
  if(rang<.5&&bte(vec2(a,q.y),0.,.27,.46,.56)+bte(vec2(a,q.y),0.,.24,.56,1.08)+bte(vec2(a,q.y),.25,.31,.62,.7)>.5)return vec4(vSiege,1.);
  if(rang<.5&&bte(vec2(a,q.y),0.,.035,0.,.46)+bte(vec2(a,q.y),0.,.25,0.,.04)>.5)return vec4(.35,.36,.37,1.);
 }else if(g>6.5){ // comptoir vitré garni
  if(rang<.5){if(bte(p,-99.,99.,1.2,1.25)>.5)return vec4(vTable*1.1,1.);if(p.y<.48)return vec4(vTable*(.6+.1*step(.5,fract(p.x*1.4))),1.);if(p.y<1.2){float l=step(.84,p.y),x=p.x/.13+l*.5,v=floor(x),h=(p.y-(l>.5?.86:.5))/.16;if(h<0.)return vec4(.75,.77,.77,1.);if(h<.6+.4*hz(v+l*9.)&&abs(fract(x)-.5)<.42)return vec4(mix(vSiege,vec3(.72,.42,.16),.35+.5*hz(v*2.3+l))*(.75+.5*hz(v*5.+l*3.)),1.);return vec4(.62,.64,.6,1.);}}
  float w=q.y-1.95;if(rang<.5&&w>0.&&w<.17&&a<.13)return vec4(1.,.8,.45,1.);
 }else{ // bureau ou comptoir d'accueil
  if(rang<.5){if(bte(vec2(a,q.y),0.,.85,.9,.96)>.5)return vec4(vTable*1.15,1.);if(a<.8&&q.y<.9)return vec4(vTable*.6,1.);if(bte(q,.2,.62,1.02,1.3)>.5)return vec4(.03,.035,.04,1.);}
 }
 return vec4(0.);
}
`+s.fragmentShader.replace('#include <map_fragment>',`{
 vec3 v=vVers;float W=vSalle.x,H=vSalle.y,D=vSalle.z,lum=vSalle.w;v.z=max(v.z,.0001);
 float tx=(v.x>0.?W-vP.x:-vP.x)/(abs(v.x)<.00001?.00001:v.x),ty=(v.y>0.?H-vP.y:-vP.y)/(abs(v.y)<.00001?.00001:v.y),tz=D/v.z,m=min(tz,min(tx,ty));
 vec3 q=vec3(vP,0.)+v*m,c;
 if(m==tz){float k=q.x/3.2+vGenre.z*.13,f=abs(fract(k*.5)*2.-1.);c=mix(textureGrad(map,vFond.xy+vec2(f,clamp(q.y/2.62,0.,1.))*vFond.zw,vec2(.0004),vec2(.0004)).rgb,vMur,.18);if(q.y>2.62)c=vMur*.82;}
 else if(m==ty){if(v.y<0.){float l=abs(fract(q.x/.17)-.5)*2.;c=vSol*(.82+.18*hz(floor(q.x/.17)))*(l>.95?.72:1.);}else{vec2 g=abs(fract(vec2(q.x/1.6+.5,q.z/1.7+.4))-.5);c=vec3(.52,.5,.46)+(g.x<.13&&g.y<.05?vec3(1.,.86,.62):vec3(0.));}}
 else{c=vMur*(q.y<1.?.62:.8);float g=abs(fract(q.z/1.5)-.5);if(q.y>1.25&&q.y<1.95&&g<.2)c=g<.17&&q.y>1.31&&q.y<1.89?mix(vSiege,vec3(.7,.66,.58),.5):vTable*.5;}
 c*=(1.-.34*clamp(q.z/D,0.,1.))*(.72+.28*smoothstep(0.,.5,q.y));
 for(int i=1;i>=0;i--){float z=D*(i==0?.27:.62),t=z/v.z;if(t<m){vec2 p=vP+v.xy*t;vec4 f=meuble(p,float(i));if(f.a>.5)c=f.rgb*(i==0?.95:.72);}}
 c*=lum;
 float g=vGenre.y,re=pow(1.-clamp(v.z/length(v),0.,1.),3.);
 if(g>.5&&g<1.5)c=mix(c,vec3(.62,.68,.69),.86); // verre dépoli
 else if(g>1.5&&g<2.5)c=mix(c,vec3(.8,.77,.7)*(.72+.2*sin(vP.x*46.)),.9); // rideau
 else if(g>2.5&&g<3.5)c*=.28; // salle éteinte
 else if(g>3.5)c=vP.y<1.2?mix(c,vec3(.62,.68,.69),.82):c; // bas dépoli
 float ciel=smoothstep(-.3,.5,v.y/length(v)+.12*sin(vP.x*1.7+vP.y*.9));
 c=mix(c,mix(vec3(.2,.21,.2),vec3(.55,.68,.8),ciel),clamp(.07+.62*re,0.,.75));
 diffuseColor.rgb=c;
}`).replace('#include <common>','#include <common>\n');
 };
 const GENRES={rien:0,tables:1,bar:2,portants:3,rayons:4,fauteuils:5,bureau:6,comptoir:7},VERRES={salle:0,depoli:1,rideau:2,sombre:3,bas_depoli:4};
 const MEUBLES={soinsCafe:'tables',boulangerie:'comptoir',boucherie:'comptoir',fromage:'comptoir',restaurant:'tables',pizzeria:'tables',asie:'tables',cafe:'tables',hotel:'tables',kebab:'bar',snack:'bar',bar:'bar',glaces:'comptoir',mode:'portants',enfant:'portants',mercerie:'rayons',sport:'portants',pressing:'portants',coiffure:'fauteuils',barbier:'fauteuils',beaute:'fauteuils',tatouage:'fauteuils',agence:'bureau',immobilier:'bureau',banque:'bureau',poste:'bureau',police:'bureau',voyages:'bureau',medical:'bureau',audition:'bureau',imprimerie:'bureau',vide:'rien',auto:'rien',garage:'rien',moto:'rien',velo:'rien',laverie:'rien',fitness:'rien',cinema:'rien'};
 const hexa=(h,k)=>/^#[0-9a-f]{6}$/i.test(h||'')?h:k;
 // Teintes d'une salle non photographiée : murs, sol, tables, sièges, lumière.
 const SALLES={soinsCafe:['#ead8c5','#bca48d','#ac745a','#748368',.94],restaurant:['#c9a57a','#7a5638','#8a5f3a','#5b3a2a',.8],pizzeria:['#d9b98a','#8a5a3a','#8a5f3a','#a83a30',.85],asie:['#8a4a38','#4a3226','#3a251b','#8a2a22',.75],cafe:['#cdb18a','#7a5a40','#9a7048','#3a3634',.85],bar:['#5b4032','#3e2c22','#6b4326','#4a2f22',.65],kebab:['#e2ddd0','#8a7f70','#8d9396','#b0302a',1],snack:['#e9d6ae','#8c7354','#a83a2c','#4a4a4a',.95],glaces:['#f6e3e0','#c9a898','#e8eff0','#e58aa0',1.05],boulangerie:['#ead3ae','#9a7a58','#a87848','#c08a4a',.95],boucherie:['#eee6de','#9c948a','#d9d5cf','#b0483e',1],fromage:['#efe4c4','#9a8a68','#a8814e','#e0bd5a',.95],mode:['#e9e4da','#a89478','#3a4043','#8a4a5a',1],coiffure:['#e4e2de','#8d8a86','#2f3436','#23272a',1],barbier:['#4a4038','#5a4636','#8a5a38','#7a2b28',.8],beaute:['#f0e2de','#c4b2a4','#e9e2da','#c98a9a',1],pharmacie:['#f0f3f1','#c4c9c6','#dfe6e2','#3f9a6a',1.1],medical:['#eaf0f1','#b7b8b3','#c9d6d8','#6fa3b8',1.05],banque:['#e4e3dd','#8f897c','#a8895e','#4b5559',1]};
 const salleType=(sc,n)=>{const q=SALLES[sc]||[['#e6e0d4','#9a8468','#8a6a48','#4a5a66',.95],['#dfe3e2','#8d8b84','#6d7577','#a8563a',.95],['#e9dcc4','#a08a70','#7a5638','#5f7a5a',.9]][n%3];return {mur:q[0],sol:q[1],table:q[2],siege:q[3],lum:q[4],prof:4.5+n%4}};
 const LIN=new Map(),L=h=>{if(!LIN.has(h))LIN.set(h,new T.Color(h).toArray());return LIN.get(h)};
 // Ajoute une vitre [t,h,d]×4 à un lot ; r : repère et salle.
 function pan(g,r,pts,verre=0){const S=vitrinesPlanche,sc=max(0,VITRINES.indexOf(r.scene)),[u0,v0]=S.uv(sc,0,0),[u1,v1]=S.uv(sc,1,1),s=r.salle,genre=GENRES[s.meuble]??GENRES[MEUBLES[r.scene]||'rayons'],[A,B,C,D]=pts,m=L(hexa(s.mur,'#d8c8ae')),p=L(hexa(s.sol,'#8a6a48')),t2=L(hexa(s.table,'#8a5f3a')),q=L(hexa(s.siege,'#3a3634'));
  for(const [t,h,d] of [A,B,C,A,C,D]){g.p.push(...r.at(t,d,h));g.uv.push(0,0);g.aP.push(t,h);g.aAxe.push(r.u,r.v);g.aSalle.push(r.w,r.haut+.1,clamp(s.prof||5,2,12),clamp(s.lum||.85,.35,1.15));g.aFond.push(u0,v0,u1-u0,v1-v0);g.aMur.push(...m);g.aSol.push(...p);g.aTable.push(...t2);g.aSiege.push(...q);g.aGenre.push(genre,verre,r.n%97)}}
 // o = outils prêtés par commerces.js : repère, planches, texte, occupation du sol.
 function dessiner(P,salle,o){
  const {at,w,y0,scene,libre,sol,occuper,n,gv,texte,picto,ombre,clair,adosse}=o,N=o.normale;
  const Q=(a,b,h0,h1,d,c)=>{const k=L(c),[A,B,C,D]=[at(a,d,h0),at(b,d,h0),at(b,d,h1),at(a,d,h1)];for(const p of [A,B,C,C,D,A]){o.gd.p.push(...p);o.gd.c.push(...k)}};                      // plaque face à la rue
  const bloc=(a,b,h0,h1,d0,d1,c)=>beam(at(a,(d0+d1)/2,(h0+h1)/2),at(b,(d0+d1)/2,(h0+h1)/2),max(.008,abs(d1-d0)),max(.008,h1-h0),c);
  const barre=(A,B,e,c)=>beam(at(...A),at(...B),e,e,c);
  const rond=(t,d,h0,h1,r,c,r1=r,k=10)=>{for(let j=0;j<k;j++){const a=j*tau/k,b=(j+1)*tau/k,p=(q,l,h)=>at(t+cos(q)*l,d+sin(q)*l,h);face(p(a,r,h0),p(b,r,h0),p(b,r1,h1),p(a,r1,h1),c);if(r1>.01)face(at(t,d,h1),p(a,r1,h1),p(b,r1,h1),at(t,d,h1),c)}};
  const boule=(t,d,h,r,c,k=1)=>{for(let i=0;i<4;i++){const a=-pi/2+i*pi/4,b=a+pi/4;rond(t,d,h+sin(a)*r*k,h+sin(b)*r*k,max(.004,cos(a)*r),i%2?c:ombre(c,.9),max(.004,cos(b)*r),8)}};
  const haut=max(2.7,...P.filter(p=>p[0]==='fenetre'||p[0]==='porte').map(p=>min(p[4],4))),repere={at,u:o.u,v:o.v,w,haut,n,scene,salle},vitre=(A,B,C,D,verre)=>pan(gv,repere,[A,B,C,D],verre);
  // Pan de mur du rez, percé de ses ouvertures.
  const E=.17,ouv=P.filter(p=>p[0]==='fenetre'||p[0]==='porte'),fond=P.filter(p=>p[0]==='mur');
  const percer=(a,b,h0,h1,d0,d1,c)=>{const X=[a,b],Y=[h0,h1];for(const q of ouv){for(const t of [q[1],q[2]])if(t>a&&t<b)X.push(t);for(const t of [q[3],q[4]])if(t>h0&&t<h1)Y.push(t)}X.sort((p,q)=>p-q);Y.sort((p,q)=>p-q);
   for(let j=1;j<Y.length;j++){let deb=null;for(let i=1;i<=X.length;i++){const plein=i<X.length&&X[i]-X[i-1]>.004&&!ouv.some(q=>{const t=(X[i]+X[i-1])/2,h=(Y[j]+Y[j-1])/2;return t>q[1]&&t<q[2]&&h>q[3]&&h<q[4]});if(plein){if(deb===null)deb=X[i-1]}else if(deb!==null&&!(i<X.length&&X[i]-X[i-1]<=.004)){if(Y[j]-Y[j-1]>.004)bloc(deb,X[i-1],Y[j-1],Y[j],d0,d1,c);deb=null}}}};
  const joints=(a,b,h0,h1,d,style,c)=>{if(style==='uni'||!style)return;
   if(style==='moellons'){let s=n*31+17;const x=()=>(s=s*48271%2147483647)/2147483647;for(let i=0;i<min(150,(b-a)*(h1-h0)*9);i++){const l=.1+x()*.2,k=.07+x()*.11,t=a+x()*(b-a-l),h=h0+x()*(h1-h0-k);if(!ouv.some(q=>t+l>q[1]-.05&&t<q[2]+.05&&h+k>q[3]-.05&&h<q[4]+.05))Q(t,t+l,h,h+k,d+i*.00002,ombre(c,1.02+x()*.26))}return}
   const [l,k]=style==='brique'?[.24,.085]:style==='bossage'?[1.1,.42]:style==='pierre'?[.7,.36]:style==='carreaux'?[.3,.3]:style==='bois_v'?[.14,99]:[99,.16];let nb=0;
   const montre=(a,b,h0,h1)=>{if(nb++>240)return;const t=(a+b)/2,h=(h0+h1)/2;if(!ouv.some(q=>t>q[1]-.02&&t<q[2]+.02&&h>q[3]-.02&&h<q[4]+.02))Q(a,b,h0,h1,d,c)};
   const T1=[a,b,...ouv.flatMap(q=>[q[1],q[2]])].filter(t=>t>=a&&t<=b).sort((p,q)=>p-q);
   if(k<9)for(let h=h0+k;h<h1-.01;h+=k)for(let i=1;i<T1.length;i++)if(T1[i]-T1[i-1]>.03)montre(T1[i-1],T1[i],h-(style==='bossage'?.02:.006),h+(style==='bossage'?.02:.006));
   if(l<9){if(k>9)for(let t=a+l;t<b-.01;t+=l){const Y=[h0,h1,...ouv.filter(q=>t>q[1]&&t<q[2]).flatMap(q=>[q[3],q[4]])].filter(h=>h>=h0&&h<=h1).sort((p,q)=>p-q);for(let i=1;i<Y.length;i++)montre(t-.006,t+.006,Y[i-1],Y[i])}
   else if(style!=='brique')for(let r=0,h=h0;h<h1-.01;h+=k,r++)for(let t=a+l*((style==='pierre'||style==='bossage')&&r%2?.5:1);t<b-.01;t+=l)montre(t-.006,t+.006,h,min(h1,h+k))}};
  const base=fond.find(p=>p[2]-p[1]>w*.8&&p[4]-p[3]>2)||fond[0],cm=hexa(base?.[7],'#e4d6bf'),top=clamp(max(3.1,...fond.map(p=>p[4]),...ouv.map(p=>p[4]+.12)),2.9,6.6);
  if(!o.mobilier)percer(0,w,o.creux,top,0,E,cm);if(base)joints(0,w,0,top,E+.004,base[12],hexa(base[8],ombre(cm,.82)));
  for(const p of fond)if(p!==base){const e=E+.03,c=hexa(p[7],cm);percer(max(0,p[1]),min(w,p[2]),p[3]<=.02?o.creux:p[3],p[4],E-.02,e,c);joints(max(0,p[1]),min(w,p[2]),max(0,p[3]),p[4],e+.004,p[12],hexa(p[8],ombre(c,.82)))}
  const arc=(a,b,h1,f)=>{const m=(a+b)/2,l=(b-a)/2;return q=>[m-cos(q*pi)*l,h1-f+sin(q*pi)*f]};
  function ouverture(p,porte){
   const [,a,b,h0,h1,d0,d1,c1,c2,c3,nb,rg,style]=p,f=clamp(d0||0,0,min((b-a)/2,h1-h0-.2)),cadre=hexa(c1,'#3a4043'),e=.055,g=.05,K=f>.03?10:1,A=arc(a,b,h1,f);
   const verre=VERRES[style]??0,plein=porte&&['bois','metal','rideau_metal','garage'].includes(style);
   const hautA=t=>{if(f<=.03)return h1;const l=(b-a)/2,x=clamp((t-(a+b)/2)/l,-1,1);return h1-f+Math.sqrt(max(0,1-x*x))*f};
   if(!plein){const k=max(1,Math.round((b-a)/ (f>.03?.16:4)));for(let i=0;i<k;i++){const s=a+(b-a)*i/k,t=a+(b-a)*(i+1)/k;vitre([s,h0,g],[t,h0,g],[t,hautA(t),g],[s,hautA(s),g],verre)}}
   else if(style==='rideau_metal'||style==='garage'){const pas=style==='garage'?.5:.09;for(let h=h0;h<h1-.01;h+=pas)bloc(a,b,h+.006,min(h1,h+pas-.012),g,g+.05,hexa(c1,'#b9bdbd'))}
   else{bloc(a,b,h0,h1,g-.02,g+.05,cadre);for(let j=0;j<max(1,nb);j++){const s=a+(b-a)*j/max(1,nb),t=a+(b-a)*(j+1)/max(1,nb);for(const [q,r] of [[h0+.15,h0+(h1-h0)*.42],[h0+(h1-h0)*.48,h1-.15]])Q(s+.12,t-.12,q,r,g+.056,ombre(cadre,.84));bloc(t-.012,t+.012,h0,h1,g,g+.06,ombre(cadre,.6))}}
   if(f>.03)for(let i=0;i<K;i++){ // écoinçons et intrados de l'arc
    const [s,x]=A(i/K),[t,z]=A((i+1)/K);face(at(s,E,x),at(t,E,z),at(t,E,h1),at(s,E,h1),cm);face(at(s,0,x),at(t,0,z),at(t,E,z),at(s,E,x),ombre(cm,.8));barre([s,g+.03,x-.02],[t,g+.03,z-.02],e,cadre)}
   else bloc(a,b,h1-e,h1,g,g+e+.02,cadre);
   for(const t of [a+e/2,b-e/2])bloc(t-e/2,t+e/2,h0,h1-f,g,g+e+.02,cadre);
   if(!plein){
    if(!porte)bloc(a,b,h0,h0+e,g,g+e+.02,cadre);
    const v=max(1,nb|0),r=max(1,rg|0);if(style==='demi'){bloc(a+e,b-e,h0,h0+.95,g-.02,g+.045,cadre);for(let j=0;j<v;j++)Q(a+(b-a)*j/v+.13,a+(b-a)*(j+1)/v-.13,h0+.16,h0+.82,g+.05,ombre(cadre,.82))}
    for(let j=1;j<v;j++){const t=a+(b-a)*j/v;bloc(t-.022,t+.022,h0,hautA(t),g,g+e,cadre)}
    if(porte){const l=min(h1-f*.5,2.15);if(h1-l>.22)bloc(a,b,l-.03,l+.03,g,g+e,cadre);bloc(a,b,h0,h0+.1,g,g+e,cadre);for(let j=0;j<v;j++){const s=a+(b-a)*(j+(v>1&&j%2===0?.86:.14))/v;if(v<3||j===1)bloc(s-.014,s+.014,.82,1.35,g+.07,g+.11,'#c3c6c4')}}
    else for(let j=1;j<r;j++){const h=h0+(h1-h0)*j/r;bloc(a,b,h-.018,h+.018,g,g+e-.01,cadre)}
   }
   if(hexa(c2)){const l=clamp(d1||.16,.05,.45),z=E+.035,s=max(o.creux,h0>.05?h0-l*.7:o.creux);for(const [x,q] of [[a-l,a],[b,b+l]])if(q>0&&x<w)bloc(max(0,x),min(w,q),s,h1-f,E-.02,z,c2);
    if(f>.03)for(let i=0;i<K;i++){const [x,q]=A(i/K),[t,r]=A((i+1)/K),B=arc(a-l,b+l,h1+l,f+l*.6),[X,Y]=B(i/K),[X2,Y2]=B((i+1)/K);face(at(x,z,q),at(t,z,r),at(X2,z,Y2),at(X,z,Y),i%2?c2:ombre(c2,.95));face(at(x,E-.1,q),at(t,E-.1,r),at(t,z,r),at(x,z,q),ombre(c2,.8));face(at(X,E,Y),at(X2,E,Y2),at(X2,z,Y2),at(X,z,Y),ombre(c2,.9))}
    else bloc(max(0,a-l),min(w,b+l),h1,h1+l,E-.02,z,c2);
    if(!porte&&h0>.12)bloc(max(0,a-l-.04),min(w,b+l+.04),h0-.09,h0,E-.02,z+.06,ombre(c2,.94));
    if(hexa(c3)){const m=(a+b)/2;bloc(m-.13,m+.13,h1-.02,h1+l+.05,z-.01,z+.045,c3)}}
  }
  const sols=(t,d)=>{const [x,,z]=at(t,d,0);return sol(x,z)-y0};                                       // le mobilier suit la pente
  const poser=(t,d,r)=>{const [x,,z]=at(t,d,0);if(!libre(x,z,r))return false;occuper(x,z,r);return true};
  const BOIS='#8a5a38';
  function chaise(t,d,a,style,c){ // a : direction du dossier
   const h=sols(t,d),q=(x,z,y)=>at(t+cos(a)*x-sin(a)*z,d+sin(a)*x+cos(a)*z,h+y),m=style==='fauteuil'||style==='tressee',s=style==='tabouret'?.72:.45,l=m?.25:.2,pied=style==='bois'?ombre(c,.85):m?ombre(c,.7):style==='plastique'||style==='metal'?ombre(c,.9):'#3a3f41';
   beam(q(-l,0,s),q(l,0,s),l*2,m?.09:.035,c);if(style!=='pliante')for(const x of [-l+.03,l-.03])for(const z of [-l+.03,l-.03])beam(q(x-.012,z,s/2),q(x+.012,z,s/2),.024,s,pied);
   if(style==='tabouret'){beam(q(-l,0,.26),q(l,0,.26),.02,.02,pied);return}
   if(style==='banc')return;
   if(style==='pliante'){for(const h of [.12,.24,.36])beam(q(l+.01,-l,s+h),q(l+.01,l,s+h),.02,.05,c);for(const z of [-l,l]){beam(q(l+.01,z,s+.2),q(l+.03,z,s+.2),.02,.44,c);beam(q(-l,z,.03),q(l,z,s),.022,.022,c);beam(q(l,z,.03),q(-l,z,s),.022,.022,c)}return}
   if(style==='bistrot')for(let j=-1;j<2;j++)beam(q(l-.01,j*.12-.02,s+.2),q(l+.01,j*.12+.02,s+.2),.03,.4,c);
   beam(q(l,-l,s+(m?.2:.32)),q(l,l,s+(m?.2:.32)),.035,m?.4:.18,c);if(m)for(const z of [-l,l])beam(q(-l,z,s+.16),q(l,z,s+.16),.045,.05,ombre(c,.9));else for(const z of [-l+.02,l-.02])beam(q(l-.012,z,s+.2),q(l+.012,z,s+.2),.024,.42,pied);
  }
  const DESSINS={
   fenetre:p=>ouverture(p,false),porte:p=>ouverture(p,true),mur(){},
   store([,a,b,h0,h1,d0,d1,c1,c2,c3,nb,m,style,txt]){
    const c=hexa(c1,'#7a2f28'),r=hexa(c2),k=r?max(3,Math.round((b-a)/.32)):max(1,Math.round((b-a)/2.4)),z=E+.05,d=clamp(d1||1.1,.3,3.4),lam=clamp((m||0)/100,0,.45),y=min(h0,h1-.08);
    if(style==='auvent'||style==='marquise'){bloc(a,b,h1-.1,h1,z,d,c);bloc(a,b,h1-.16,h1+.03,d-.04,d,ombre(c,.85));if(style==='marquise')for(const t of [a+.15,b-.15])barre([t,z,h1+.75],[t,d-.1,h1],.025,'#6d7375');return}
    const G=style==='corbeille'?6:1,F=i=>style==='corbeille'?[z+(d-z)*sin(i/G*pi/2),y+(h1-y)*cos(i/G*pi/2)]:[z+(d-z)*i/G,h1+(y-h1)*i/G];
    for(let j=0;j<k;j++){const s=a+(b-a)*j/k,t=a+(b-a)*(j+1)/k,q=r&&j%2?r:c;for(let i=0;i<G;i++){const [e,x]=F(i),[f,v]=F(i+1);face(at(s,e,x),at(t,e,x),at(t,f,v),at(s,f,v),i%2&&!r?ombre(q,.96):q)}if(lam>.01){Q(s,t,y-lam,y,d,ombre(q,.93));if(nb>9)for(let z=s;z<t-.02;z+=.16){const x=min(t,z+.16);face(at(z,d,y-lam),at(x,d,y-lam),at((z+x)/2+.03,d,y-lam-.06),at((z+x)/2-.03,d,y-lam-.06),ombre(q,.93))}}}
    if(style==='corbeille')for(const t of [a,b])for(let i=0;i<G;i++){const [e,x]=F(i),[f,v]=F(i+1);face(at(t,e,x),at(t,f,v),at(t,f,y),at(t,e,y),ombre(c,.88))}
    else{bloc(a,b,h1-.05,h1+.06,E,z+.06,'#d5d6d2');for(const t of [a+.06,b-.06]){barre([t,z,h1-.12],[t,(z+d)/2,(h1+y)/2-.16],.028,'#c9cccb');barre([t,(z+d)/2,(h1+y)/2-.16],[t,d-.02,y],.028,'#c9cccb')}}
    bloc(a,b,y-.02,y+.03,d-.03,d+.012,style==='corbeille'?ombre(c,.8):'#d5d6d2');
    if(txt&&lam>.1)texte(txt,(a+b)/2,y-lam/2,d+.016,lam*.74,b-a-.3,hexa(c3,clair(c)>140?'#2c2a28':'#ffffff'),nb%4)},
   enseigne([,a,b,h0,h1,d0,d1,c1,c2,c3,nb,m,style,txt]){
    const h=h1-h0,z=E+(style==='caisson'?clamp(d1||.16,.06,.4):style==='panneau'?.045:style==='ovale'?.05:.02),e=hexa(c2,'#ffffff'),t=(a+b)/2;
    if(style==='vitrine'){if(txt)texte(txt,t,(h0+h1)/2,.085,h*.86,b-a,e,nb%4);return}
    if(style==='ovale'){const K=18;for(let j=0;j<K;j++){const q=j*tau/K,r=(j+1)*tau/K,X=(s,k)=>at(t+cos(s)*(b-a)/2*k,z,(h0+h1)/2+sin(s)*h/2*k);if(hexa(c3))face(X(q,1.05),X(r,1.05),X(r,1.05),at(t,z-.008,(h0+h1)/2),c3);face(X(q,1),X(r,1),X(r,1),at(t,z,(h0+h1)/2),hexa(c1,'#2b3038'))}}
    else if(style!=='lettres'&&style!=='neon'){bloc(a,b,h0,h1,E-.03,z,hexa(c1,'#2b3038'));if(hexa(c3)){for(const [q,r] of [[h0,h0+.03],[h1-.03,h1]])bloc(a,b,q,r,E,z+.012,c3);for(const [q,r] of [[a,a+.03],[b-.03,b]])bloc(q,r,h0,h1,E,z+.012,c3)}}
    if(txt)texte(txt,t,(h0+h1)/2,z+(style==='lettres'?.035:.014),h*(style==='lettres'||style==='neon'?.98:.68),(b-a)*(style==='lettres'?1:.86),e,nb%4);
    if(m>0)for(let j=0;j<min(m,8);j++){const s=a+(b-a)*(j+.5)/min(m,8);barre([s,E,h1+.12],[s,z+.36,h1+.2],.022,'#2b2e30');rond(s,z+.36,h1+.09,h1+.2,.06,'#2b2e30',.02,8)}},
   drapeau([,a,,h0,h1,d0,d1,c1,c2,c3,nb,m,style,txt]){const d=clamp(d1||.75,.35,1.4),h=h1-h0,c=hexa(c1,'#2b3038'),e=hexa(c2,'#fff'),l=d-E-.1,P2=(s,t,x)=>[at(a+s*.034,E+.1+t,x)][0];
    barre([a,E,h1+.05],[a,d,h1+.05],.026,'#2b2d2e');if(style==='fer_forge'){barre([a,E,h1-.25],[a,d*.6,h1+.05],.018,'#2b2d2e');for(let j=0;j<8;j++){const q=j*tau/8,r=q+tau/8;barre([a,E+.2+cos(q)*.09,h1+.2+sin(q)*.09],[a,E+.2+cos(r)*.09,h1+.2+sin(r)*.09],.014,'#2b2d2e')}}
    if(style==='rond'){const K=16,R=min(l,h)/2,m2=E+.1+l/2,y=(h0+h1)/2;for(const s of [-1,1])for(let j=0;j<K;j++){const q=j*tau/K,r=q+tau/K;face(at(a+s*.03,m2,y),at(a+s*.03,m2+cos(q)*R,y+sin(q)*R),at(a+s*.03,m2+cos(r)*R,y+sin(r)*R),at(a+s*.03,m2,y),c)}}
    else beam(at(a,E+.1,(h0+h1)/2),at(a,d,(h0+h1)/2),.05,h,c);
    if(txt)o.texteCote(txt,a,E+.1+l/2,(h0+h1)/2,l*.86,h*.6,e,nb%4,.036);else if(m>=0)o.pictoCote(a,E+.1+l/2,(h0+h1)/2,min(l,h)*.78,e,.036)},
   picto([,a,b,h0,h1,d0,d1,c1]){picto((a+b)/2,(h0+h1)/2,E+.03,min(b-a,h1-h0),hexa(c1,'#fff'))},
   disque([,a,b,h0,h1,d0,d1,c1]){const K=18,t=(a+b)/2,y=(h0+h1)/2,z=E+max(.02,d1||.05);for(let j=0;j<K;j++){const q=j*tau/K,r=q+tau/K,X=s=>[t+cos(s)*(b-a)/2,y+sin(s)*(h1-h0)/2];const [x,v]=X(q),[X2,V2]=X(r);face(at(t,z,y),at(x,z,v),at(X2,z,V2),at(t,z,y),hexa(c1,'#fff'));face(at(x,E,v),at(X2,E,V2),at(X2,z,V2),at(x,z,v),ombre(hexa(c1,'#fff'),.8))}},
   volet([,a,b,h0,h1,d0,d1,c1,,,nb,m,style]){const c=hexa(c1,'#6b8a7a'),z=E+.02;bloc(a,b,h0,h1,z,z+.035,c);if(style!=='plein')for(let h=h0+.08;h<h1-.06;h+=.07)if(abs(h-(h0+h1)/2)>.05)Q(a+.05,b-.05,h,h+.018,z+.039,ombre(c,.72))},
   corniche([,a,b,h0,h1,d0,d1,c1]){const c=hexa(c1,'#cfc6b4'),d=E+clamp(d1||.08,.02,.7);bloc(a,b,h0,h1,E-.02,d,c);if(h1-h0>.12)bloc(a,b,h1-.05,h1,E,d+.05,ombre(c,1.04))},
   pilier([,a,b,h0,h1,d0,d1,c1,c2,,nb,m,style]){const c=hexa(c1,'#cfc6b4'),d=E+clamp(d1||.08,.02,1.5);if(style==='rond')rond((a+b)/2,(E+d)/2,h0<=.02?o.creux:h0,h1,(b-a)/2,c,(b-a)/2,12);else bloc(a,b,h0<=.02?o.creux:h0,h1,E-.02,d,c);if(hexa(c2)){bloc(a-.03,b+.03,h1-.14,h1,E-.02,d+.03,c2);bloc(a-.03,b+.03,o.creux,.22,E-.02,d+.03,c2)}},
   marche([,a,b,h0,h1,d0,d1,c1,,,nb]){const c=hexa(c1,'#b3ada1'),k=clamp(nb||1,1,5),D=clamp(d1||.35,.2,1.6),H=clamp(h1||.15,.05,.8);for(let j=0;j<k;j++)bloc(a-.03*j,b+.03*j,o.creux,H*(k-j)/k,E-.02,E+D*(j+1)/k,ombre(c,1-.03*j))},
   estrade([,a,b,h0,h1,d0,d1,c1,,,nb,m,style]){const c=hexa(c1,'#a9794c'),k=max(1,Math.round((d1-d0)/.14)),H=clamp(h1||.06,.02,.25);if(!passe(a,b,d0,d1))return;for(let i=0;i<k;i++){const d=d0+(d1-d0)*i/k,e=d0+(d1-d0)*(i+1)/k-(style==='bois'?.012:0),q=style==='bois'&&i%3===1?ombre(c,.92):c,h=[sols(a,d),sols(b,d)];face(at(a,d,h[0]+H),at(b,d,h[1]+H),at(b,e,sols(b,e)+H),at(a,e,sols(a,e)+H),q)}},
   table([,t,,,,d,,c1,c2,c3,nb,m,style,txt]){
    const haute=style==='haute'||style==='tonneau',r=style==='longue'?.95:haute?.34:.4,k=clamp(nb??2,0,8);
    // Une table gênée par un passage ou une voisine se décale, comme le ferait le patron ; elle ne disparaît pas.
    if(o.mobilier){let ok=false;const [x0,,z0]=at(t,d,0);for(const [a,b] of surVoieRue(x0,z0,.62)?[[0,-.6],[0,-1.2],[.6,-.6],[-.6,-.6],[0,-1.9],[.7,-1.3],[-.7,-1.3]]:[[0,0]])if(poser(t+a,d+b,.62)){t+=a;d+=b;ok=true;break}if(!ok)return}else{let ok=false;for(const [a,b] of [[0,0],[0,.45],[.5,0],[-.5,0],[0,-.4],[1.1,0],[-1.1,0],[0,1],[1.1,.8],[-1.1,.8],[1.9,0],[-1.9,0],[0,1.8],[1.5,1.8],[-1.5,1.8],[2.8,.3],[-2.8,.3]])if(d+b>.72&&poser(t+a,d+b,.62)){t+=a;d+=b;ok=true;break}if(!ok)return}
    const c=hexa(c1,BOIS),s=hexa(c2,'#3b3f41'),p=hexa(c3,'#2f3436'),h=sols(t,d),H=haute?1.07:.74;
    if(style==='tonneau'){rond(t,d,h,h+.45,.24,BOIS,.3,10);rond(t,d,h+.45,h+.92,.3,BOIS,.24,10);for(const x of [.16,.45,.78])rond(t,d,h+x,h+x+.04,.305,'#3a3c3d',.305,10);rond(t,d,h+.92,h+.96,.36,c,.36,12)}
    else{const X=(x,z,q)=>at(t+x,d+z,h+q);if(style==='longue'){beam(X(-r,0,H),X(r,0,H),.72,.05,c);for(const x of [-r+.12,r-.12])for(const z of [-.27,.27])beam(X(x-.03,z,H/2),X(x+.03,z,H/2),.06,H,p)}else{if(style==='carree')beam(X(-.36,0,H),X(.36,0,H),.72,.04,c);else rond(t,d,h+H-.03,h+H,r,c,r,14);pole(X(0,0,-.02),H,.05,p);rond(t,d,h,h+.03,.22,p,.2,10)}}
    const T2=txt||'bois';if(style==='longue'){for(const z of [-1,1])if(T2==='banc')beam(at(t-r,d+z*.6,h+.44),at(t+r,d+z*.6,h+.44),.28,.05,s);else for(let j=0;j<max(1,k>>1);j++)chaise(t-r+(j+.5)*2*r/max(1,k>>1),d+z*.62,z*pi/2,T2,s)}
    else for(let j=0;j<k;j++){const a=k<=2?j*pi:j*tau/k+pi/4*(k===4?1:0);chaise(t+cos(a)*(haute?.55:.66),d+sin(a)*(haute?.55:.66),a,haute?'tabouret':T2,s)}},
   parasol([,t,,,h1,d,d1,c1,c2,,nb,m,style]){const [x,,z]=at(t,d,0);if(o.parasolGene(x,z))return;const R=clamp((d1||2.6)/2,.9,2.4),H=clamp(h1||2.6,2.2,3.4),h=sols(t,d),c=hexa(c1,'#efe6d2'),r=hexa(c2,ombre(c,.92)),K=style==='carre'?4:8,Z=style==='carre'?pi/4:0,l=style==='carre'?R*1.41:R;pole(at(t,d,h),H-.1,.05,'#8a8f8f');rond(t,d,h,h+.08,.26,'#6f7473',.24,10);for(let j=0;j<K;j++){const a=Z+j*tau/K,b=a+tau/K,q=(s,e)=>at(t+cos(s)*l,d+sin(s)*l,h+H-.42-e),f=j%2?r:c;face(at(t,d,h+H),q(a,0),q(b,0),at(t,d,h+H),f);face(q(a,0),q(b,0),q(b,.17),q(a,.17),ombre(f,.94))}},
   jardiniere([,a,b,h0,h1,d0,d1,c1,c2,c3]){const z=d0>=E?d0:E+.02,e=z+clamp((d1||z+.24)-z,.12,.7),auSol=h0<.05,h=auSol?sols((a+b)/2,(z+e)/2):h0,H=clamp(h1-h0,.12,1.1),bac=H*.55;if(auSol&&z>.5&&!passe(a,b,z,e))return;if(auSol)for(let t=a+.3;t<b;t+=.6)if(!poser(t,(z+e)/2,.24))return;bloc(a,b,h,h+bac,z,e,hexa(c1,'#7a5a3e'));const f=hexa(c2,'#4d7a3f'),l=hexa(c3);let s=n*13+Math.round(a*7);const x=()=>(s=s*48271%2147483647||7)/2147483647;for(let t=a+.07;t<b-.03;t+=.13){const q=bac+(H-bac)*(.55+x()*.45),k=z+(e-z)*(.3+.4*x());bloc(t-.075,t+.075,h+bac-.02,h+q,k-.09,k+.09,x()>.5?f:ombre(f,.86));if(l&&x()>.3){const v=t+x()*.08-.04;bloc(v-.035,v+.035,h+q-.03,h+q+.04,k-.02,k+.1,x()>.8?ombre(l,1.12):l)}}},
   pot([,t,,,h1,d,,c1,c2,c3,nb,m,style]){if(!poser(t,d,.22))return;const c=hexa(c1,'#6b6f6e'),f=hexa(c2,'#48683c'),H=clamp(h1||1.2,.4,3.2),b=min(.5,H*.34),h=sols(t,d);rond(t,d,h,h+b,.17,c,.22,10);
    if(style==='boule'){pole(at(t,d,h+b),H-b-.35,.04,'#6b4d33');boule(t,d,h+H-.3,.3,f)}
    else if(style==='cypres'||style==='arbuste')for(let j=0;j<5;j++)rond(t,d,h+b+(H-b)*j/5,h+b+(H-b)*(j+1)/5,(style==='cypres'?.2:.3)*(1-j*.13),j%2?f:ombre(f,.88),(style==='cypres'?.2:.3)*(1-(j+1)*.15),8);
    else if(style==='palmier'){pole(at(t,d,h+b),H-b-.3,.07,'#8a6d4e');for(let j=0;j<9;j++){const a=j*tau/9;face(at(t,d,h+H-.3),at(t+cos(a-.12)*.5,d+sin(a-.12)*.5,h+H),at(t+cos(a)*.85,d+sin(a)*.85,h+H-.42),at(t+cos(a+.12)*.5,d+sin(a+.12)*.5,h+H),j%2?f:ombre(f,.85))}}
    else if(style==='bambou')for(let j=0;j<9;j++){const x=cos(j*2.4)*.13,z=sin(j*2.4)*.13;pole(at(t+x,d+z,h+b),(H-b)*(.75+j%3*.12),.018,'#8c9a4c');for(let i=2;i<6;i++)bloc(t+x-.1,t+x+.1,h+b+(H-b)*i/6,h+b+(H-b)*i/6+.05,d+z-.05,d+z+.05,i%2?f:ombre(f,.85))}
    else{const x=style==='olivier'?.3:.24;if(style==='olivier')pole(at(t,d,h+b),(H-b)*.5,.05,'#7d6a52');for(let j=0;j<8;j++)boule(t+cos(j*2.4)*x*.6,d+sin(j*2.4)*x*.6,h+b+(H-b)*(style==='olivier'?.55+.4*(j%4)/4:.25+.6*(j%4)/4),x*.5,j%2?f:ombre(f,.86));if(style==='fleurs')for(let j=0;j<12;j++)boule(t+cos(j*2.4)*x*.85,d+sin(j*2.4)*x*.85,h+b+(H-b)*(.4+.55*(j%5)/5),.05,hexa(c3,'#d6455a'))}},
   lanterne([,t,,h0,h1,d0,,c1,c2,,nb,m,style]){const c=hexa(c1,'#26282a'),l=hexa(c2,'#ffe9bd'),y=h0,z=E+.22;if(style==='suspension'){const d=d0||E+.3;barre([t,d,y+.55],[t,d,y+.2],.012,c);rond(t,d,y,y+.2,.15,c,.04,10);rond(t,d,y-.02,y,.09,l,.09,8);return}if(style==='lampion'){const d=d0||E+.3;barre([t,d,y+.5],[t,d,y+.34],.01,c);boule(t,d,y+.18,.17,hexa(c2,'#d8362c'),1.05);rond(t,d,y-.04,y+.02,.07,'#e3b84a',.07,8);return}if(style==='spot'){barre([t,E,y],[t,z,y+.05],.03,c);rond(t,z,y-.03,y+.09,.06,c,.05,8);return}barre([t,E,y+.25],[t,z,y+.32],.025,c);bloc(t-.075,t+.075,y,y+.24,z-.075,z+.075,l);for(const s of [-.08,.08])for(const q of [-.08,.08])bloc(t+s-.01,t+s+.01,y-.02,y+.26,z+q-.01,z+q+.01,c);bloc(t-.1,t+.1,y+.25,y+.3,z-.1,z+.1,c);bloc(t-.09,t+.09,y-.03,y,z-.09,z+.09,c)},
   menu([,a,b,h0,h1,d0,d1,c1,c2,,nb,m,style]){const z=E+.02,noir=style==='ardoise',f=hexa(c2,noir?'#23282a':'#f6f1e4');let x=ouv.some(q=>(a+b)/2>q[1]&&(a+b)/2<q[2]&&(h0+h1)/2>q[3]&&(h0+h1)/2<q[4])?.075:z;bloc(a,b,h0,h1,x,x+.03,hexa(c1,'#4a3a2c'));Q(a+.03,b-.03,h0+.03,h1-.03,x+.034,f);const e=noir?'#e8e4d8':ombre(f,.5);if(style!=='affiche')for(let h=h1-.1,j=0;h>h0+.07&&j<14;h-=max(.05,(h1-h0)/13),j++)Q(a+.07,a+.07+(b-a-.14)*(j?.55+(j*37%10)/22:.8),h-.009,h+.009,x+.037,e);else{Q(a+.03,b-.03,h0+(h1-h0)*.45,h1-.03,x+.036,hexa(c1,'#c8453b'));for(let j=0;j<3;j++)Q(a+.07,b-.07-j*.04,h0+(h1-h0)*(.32-j*.09),h0+(h1-h0)*(.35-j*.09),x+.037,e)}},
   chevalet([,t,,,h1,d,,c1,c2,,nb,m,,txt]){if(!poser(t,d,.3))return;const H=clamp(h1||1,.6,1.4),h=sols(t,d),c=hexa(c1,'#6b4a2f'),f=hexa(c2,'#23282a');for(const s of [-1,1]){const A=x=>at(t-.29,d+s*x,h),z=(q,k)=>[q[0],q[1]+k,q[2]];face(z(at(t-.29,d+s*.22,h),0),z(at(t+.29,d+s*.22,h),0),z(at(t+.29,d+s*.03,h),H),z(at(t-.29,d+s*.03,h),H),c);const e=s*.012;face(at(t-.25,d+s*.2+e,h+.1),at(t+.25,d+s*.2+e,h+.1),at(t+.25,d+s*.05+e,h+H-.05),at(t-.25,d+s*.05+e,h+H-.05),f)}for(let j=0;j<6;j++){const k=.86-j*.11,z=.2-.17*k+.022;face(at(t-.19,d+z,h+H*k),at(t-.19+.2+(j*37%10)*.017,d+z,h+H*k),at(t-.19+.2+(j*37%10)*.017,d+z-.004,h+H*k+.022),at(t-.19,d+z-.004,h+H*k+.022),clair(f)<120?'#eeeadd':'#3a3a3a')}},
   presentoir([,a,b,h0,h1,d0,d1,c1,c2,c3,nb,m,style]){const z=max(d0,E+.05),e=max(z+.3,d1),t=(a+b)/2,d=(z+e)/2;if(!passe(a,b,z,e)||!poser(t,d,min(.6,(b-a)/2)))return;const h=sols(t,d),H=clamp(h1||1,.3,2),c=hexa(c1,'#8a6a48');let s=n*7+3;const x=()=>(s=s*48271%2147483647)/2147483647,C=[hexa(c2,'#c8453b'),hexa(c3,'#e0a93b'),'#5f8f3f','#e9dfc8','#7a3a62'];
    if(style==='portant'){for(const q of [a,b])bloc(q-.015,q+.015,h,h+H,d-.015,d+.015,'#8d9294');bloc(a,b,h+H-.03,h+H,d-.015,d+.015,'#8d9294');for(let q=a+.06;q<b-.04;q+=.075)bloc(q,q+.055,h+H-.75-.3*x(),h+H-.05,d-.2,d+.2,C[Math.floor(x()*5)]);return}
    if(style==='tourniquet'){pole(at(t,d,h),H,.04,'#8d9294');for(let j=0;j<4;j++)for(let i=0;i<8;i++){const q=i*tau/8;const X=t+cos(q)*.2,Z=d+sin(q)*.2,Y=h+.45+j*(H-.5)/4;bloc(X-.055,X+.055,Y,Y+.2,Z-.02,Z+.02,C[Math.floor(x()*5)])}return}
    if(style==='velos'){for(let q=a+.3;q<b;q+=.6)for(const [k,r] of [[-.5,.33],[.5,.33]]){for(let j=0;j<12;j++){const p2=j*tau/12,r2=p2+tau/12;barre([q,d+k+cos(p2)*r,h+.34+sin(p2)*r],[q,d+k+cos(r2)*r,h+.34+sin(r2)*r],.03,'#22262a')}barre([q,d-.5,h+.34],[q,d+.1,h+.78],.035,C[Math.floor(x()*5)]);barre([q,d+.1,h+.78],[q,d+.5,h+.34],.035,C[0])}return}
    const N2=style==='cageots'?max(1,Math.round((H-.2)/.33)):1;for(let j=0;j<N2;j++){const y=h+(style==='cageots'?.28+j*.33:H-.3),q=e-(e-z)*j/N2,k=q-(e-z)/N2;bloc(a,b,j?y-.02:h,y+.1,k,q,c);for(let i=a+.09;i<b-.05;i+=.15)for(let g=k+.08;g<q-.04;g+=.15){const f=C[(Math.floor((i-a)/.5)+j)%5];if(style==='fleurs'){bloc(i-.05,i+.05,y+.1,y+.3+.12*x(),g-.05,g+.05,'#4d7a3f');bloc(i-.06,i+.06,y+.3,y+.42+.1*x(),g-.06,g+.06,f)}else bloc(i-.055,i+.055,y+.1,y+.18+.04*x(),g-.055,g+.055,f)}}},
   guirlande([,a,b,h0,h1,d0,d1,c1,c2,,nb,m,style]){const k=max(3,Math.round((b-a)/.32)),z=max(E+.05,d0||0),e=d1||z,X=j=>{const q=j/k;return [a+(b-a)*q,z+(e-z)*q,h1-(h1-h0)*4*q*(1-q)]};for(let j=0;j<k;j++){const A=X(j),B=X(j+1);barre(A,B,.012,'#2a2c2d');const M=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2];if(style==='fanions')face(at(A[0],A[1],A[2]),at(B[0],B[1],B[2]),at(...[M[0],M[1],M[2]-.24]),at(A[0],A[1],A[2]),j%2?hexa(c1,'#c8453b'):hexa(c2,'#f4efe2'));else boule(M[0],M[1],M[2]-.05,.04,hexa(c1,'#ffe3a0'))}},
   barriere([,a,b,h0,h1,d0,d1,c1,c2,,nb,m,style]){const z=max(d0,.5),H=clamp(h1||1,.4,2);if(!passe(a,b,z-.1,z+.1))return;const k=max(1,Math.round((b-a)/1.2)),c=hexa(c1,'#4a4f51'),f=hexa(c2,'#8fa3a3');for(let j=0;j<k;j++){const s=a+(b-a)*j/k,t=a+(b-a)*(j+1)/k;if(!poser((s+t)/2,z,.3))continue;const h=sols((s+t)/2,z);if(style==='haie'){bloc(s,t,h,h+H*.35,z-.16,z+.16,c);for(let q=s+.06;q<t;q+=.16)bloc(q-.09,q+.09,h+H*.33,h+H*(.9+.1*sin(q*9)),z-.14,z+.14,Math.round(q*9)%2?hexa(c2,'#4d6b3a'):ombre(hexa(c2,'#4d6b3a'),.86))}else{for(const q of [s+.02,t-.02])bloc(q-.02,q+.02,h,h+H,z-.02,z+.02,c);if(style==='corde')barre([s,z,h+H*.85],[t,z,h+H*.85],.03,f);else if(style==='treillis'){for(let q=-H;q<t-s;q+=.17)for(const g of [0,1]){const x0=max(0,q),x1=min(t-s,q+H);if(x1-x0<.04)continue;const Y=x=>g?H-(x-q):x-q;barre([s+x0,z,h+clamp(Y(x0),.05,H)],[s+x1,z,h+clamp(Y(x1),.05,H)],.022,f)}bloc(s,t,h+H-.05,h+H,z-.02,z+.02,f)}else if(style==='bois')for(let q=s+.08;q<t;q+=.13)bloc(q-.045,q+.045,h+.06,h+H-.04,z-.012,z+.012,f);else bloc(s+.05,t-.05,h+.08,h+H-.04,z-.008,z+.008,f)}}},
   statue([,t,,,h1,d,,c1,c2,,nb,m,style]){if(!poser(t,d,.22))return;const c=hexa(c1,'#e6e4dc'),H=clamp(h1||.7,.3,2.2),h=sols(t,d);if(style==='lion'){bloc(t-.14,t+.14,h,h+H*.18,d-.16,d+.16,ombre(c,.92));bloc(t-.1,t+.1,h+H*.18,h+H*.6,d-.13,d+.06,c);for(const s of [-.07,.07])bloc(t+s-.035,t+s+.035,h+H*.18,h+H*.52,d+.06,d+.14,ombre(c,.95));boule(t,d+.05,h+H*.76,H*.2,c);boule(t,d+.05+H*.16,h+H*.72,H*.09,ombre(c,.92))}
    else if(style==='cone'){rond(t,d,h,h+H*.6,.04,'#d59a52',.2,10);boule(t,d,h+H*.72,.24,hexa(c1,'#f7c6d2'));boule(t,d,h+H*.9,.17,hexa(c2,'#fff3d0'))}
    else{rond(t,d,h,h+H*.55,.17,c,.13,10);rond(t,d,h+H*.55,h+H*.82,.17,c,.1,10);boule(t,d,h+H*.9,H*.09,hexa(c2,ombre(c,.9)))}},
   boite([,a,b,h0,h1,d0,d1,c1]){const auSol=h0<.04&&d1>.6;if(auSol&&(!passe(a,b,d0,d1)||!poser((a+b)/2,(d0+d1)/2,clamp((b-a)/2,.2,.7))))return;const h=auSol?sols((a+b)/2,(d0+d1)/2):0;bloc(a,b,h0+h,h1+h,max(d0,.06),max(d0+.02,d1),hexa(c1,'#8d9294'))}
  };
  const passe=(a,b,d0,d1)=>{for(const t of [a,(a+b)/2,b])for(const d of [d0,d1]){const [x,,z]=at(t,d,0);if(!libre(x,z,.1))return false}return true};
  for(const p of P)DESSINS[p[0]]?.(p);
  // Pied de mur et seuil : jamais de jour sous la façade.
  if(!o.mobilier)bloc(0,w,o.creux,.03,0,E+.03,'#a39d92')
 }
 return {salleMat,dessiner,pan,salleType,neuf:()=>({p:[],uv:[],aP:[],aAxe:[],aSalle:[],aFond:[],aMur:[],aSol:[],aTable:[],aSiege:[],aGenre:[]}),
  geometrie(g){const b=new T.BufferGeometry();for(const [k,q,l] of [['position',g.p,3],['uv',g.uv,2],['aP',g.aP,2],['aAxe',g.aAxe,2],['aSalle',g.aSalle,4],['aFond',g.aFond,4],['aMur',g.aMur,3],['aSol',g.aSol,3],['aTable',g.aTable,3],['aSiege',g.aSiege,3],['aGenre',g.aGenre,3]])b.setAttribute(k,new T.Float32BufferAttribute(q,l));return b}}
})();
