// Îlot Sud : façades travée par travée, portique, cour, marches de la place. Sources et repères : src/ilotSud.js.
// Axes des poteaux relevés sur les plans ; niveaux relevés sur la façade nord et calés sur les toits de swissSURFACE3D.
// Estimé : position des stores et des rideaux, plantes des bacs, mobilier de la cour autre que bancs et bornes.
const atelierFacades={}; // aides reprises par src/quartierHallesDessin.js
{
 let graine=7919;const rd=()=>(graine=graine*48271%2147483647)/2147483647,un=l=>l[Math.floor(rd()*l.length)];
 const BETON='#b9ab92',BETON2='#a4967e',OR='#a97619',OR2='#956513',BRUN='#6b5644',ALU='#c4c8c8';
 // ---- Lots de triangles : béton, tôle dorée, vitrages, stores, garde-corps.
 const mat=(nom,o)=>{const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...o});m.name=nom;return m};
 const lames=(()=>{const s=canvas(8,64),c=s.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,8,64);for(let i=0;i<8;i++){c.fillStyle='#8a8178';c.fillRect(0,i*8+5,8,2);c.fillStyle='#d8d0c6';c.fillRect(0,i*8+1,8,1)}const t=new T.CanvasTexture(s);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t})();
 const enrobe=(()=>{const s=canvas(512),c=s.getContext('2d');c.fillStyle='#8b8883';c.fillRect(0,0,512,512);c.globalAlpha=.4;c.drawImage(pavingMaterials.asphalt,0,0);const t=new T.CanvasTexture(s);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t})();
 const M={beton:mat('Béton clair de l’îlot',{roughness:.92}),or:mat('Tôle dorée',{roughness:.5,metalness:.22}),verre:mat('Vitrage de l’îlot',{roughness:.14,metalness:.35}),
  store:mat('Stores à lames',{roughness:.7,map:lames}),dalle:mat('Dalles de l’îlot',{roughness:.95}),garde:mat('Garde-corps en verre',{roughness:.08,metalness:.2,transparent:true,opacity:.42,depthWrite:false}),sol:mat('Enrobé de la place',{roughness:1,map:enrobe})};
 const boule=new T.IcosahedronGeometry(1,0).attributes.position,touffe=(x,y,z,r,h)=>{const c=un(['#3f5a2c','#4a6733','#55713c','#38502a','#5d6f4e','#6a5f7d']),a=rd()*tau;for(let k=0;k<boule.count;k+=3){const v=[0,1,2].map(i=>{const p=boule.getX(k+i),q=boule.getZ(k+i);return [x+(p*cos(a)-q*sin(a))*r,y+h*.45+boule.getY(k+i)*h*.55,z+(p*sin(a)+q*cos(a))*r]});face(v[0],v[1],v[2],v[2],c)}};
 const lots={},teintes=new Map(),rgb=c=>{if(!teintes.has(c))teintes.set(c,new T.Color(c).toArray());return teintes.get(c)};
 const quad=(m,a,b,c,d,col,uv)=>{const g=lots[m]||(lots[m]={p:new Flot,c:new Flot,uv:new Flot}),k=rgb(col),U=uv||[[0,0],[1,0],[1,1],[0,1]];for(const i of [0,1,2,2,3,0]){g.p.push(...[a,b,c,d][i]);g.c.push(...k);if(M[m].map)g.uv.push(...U[i])}};
 const nappe=(m,pts,y,col,trous=[])=>{const V=p=>p.map(([x,z])=>new T.Vector2(x,z)),t=[...pts,...trous.flat()],h=typeof y==='function'?y:()=>y;for(const [a,b,c] of T.ShapeUtils.triangulateShape(V(pts),trous.map(V))){const q=[a,b,c].map(i=>[t[i][0],h(...t[i]),t[i][1]]);quad(m,q[0],q[1],q[2],q[2],col,[...q,q[2]].map(p=>[p[0]/10.75,p[2]/10.75]))}};
 const monde=p=>p.map(([x,y])=>ilotMonde(x,y)),sol=(x,z)=>groundY(x,z);
 // ---- Travées. Nœud : [x,y,poteau 1 ou 0, 'l' si la travée qui suit est une loggia]. Sens horaire : la façade regarde à gauche.
 const suite=(L,ferme=true,monde=ilotMonde)=>{
  const N=L.map(q=>({p:monde(q[0],q[1]),c:q[2]??1,l:q[3]==='l'})),n=N.length,B=[];
  for(let i=0;i<(ferme?n:n-1);i++){const a=N[i],b=N[(i+1)%n],w=hypot(b.p[0]-a.p[0],b.p[1]-a.p[1]),u=(b.p[0]-a.p[0])/w,v=(b.p[1]-a.p[1])/w;B.push({a,b,w,u,v,at:(s,o,y)=>[a.p[0]+u*s+v*o,y,a.p[1]+v*s-u*o]})}
  // Onglets : prolongement de chaque face pour rejoindre la suivante.
  B.forEach((b,i)=>{const t=(p,q)=>p&&q?Math.tan(Math.atan2(p.u*q.v-p.v*q.u,p.u*q.u+p.v*q.v)/2):0;b.k0=t(ferme||i?B[(i+B.length-1)%B.length]:null,b);b.k1=t(b,ferme||i<B.length-1?B[(i+1)%B.length]:null)});
  return B
 };
 // Bande horizontale continue : face avant, dessus, dessous.
 const bande=(m,b,y0,y1,o1,o0,col)=>{const P=(e,o,y)=>b.at(e?b.w+b.k1*o:-b.k0*o,o,y);quad(m,P(0,o1,y0),P(1,o1,y0),P(1,o1,y1),P(0,o1,y1),col);quad(m,P(0,o0,y1),P(1,o0,y1),P(1,o1,y1),P(0,o1,y1),col);quad(m,P(0,o0,y0),P(1,o0,y0),P(1,o1,y0),P(0,o1,y0),BETON2)};
 const pan=(m,b,s0,s1,y0,y1,o,col,uv)=>quad(m,b.at(s0,o,y0),b.at(s1,o,y0),b.at(s1,o,y1),b.at(s0,o,y1),col,uv);
 const boite=(m,b,s0,s1,o0,o1,y0,y1,col,dessus=true)=>{pan(m,b,s0,s1,y0,y1,o1,col);for(const s of [s0,s1])quad(m,b.at(s,o0,y0),b.at(s,o1,y0),b.at(s,o1,y1),b.at(s,o0,y1),col);if(dessus)for(const y of [y0,y1])quad(m,b.at(s0,o0,y),b.at(s1,o0,y),b.at(s1,o1,y),b.at(s0,o1,y),col)};
 const poteau=(b,y0,y1,e=.29,av=.3)=>boite('beton',b,-e,e,-.28,av,y0,y1,BETON,false);
 const CIEL=['#55656f','#64757e','#46555e','#3a464d','#6c7c83','#2d373d'],STORE=['#a88a6a','#a88a6a','#5d4a3c','#4f4038','#97795b'];
 const store=(b,s0,s1,y0,y1,o,col)=>pan('store',b,s0,s1,y0,y1,o,col,[[0,y0*1.6],[1,y0*1.6],[1,y1*1.6],[0,y1*1.6]]);
 // Fenêtre toute hauteur entre deux panneaux dorés.
 const fenetre=(b,y0,y1,o={})=>{
  const w=b.w,m=o.m??(w>4?.78:w<2.75?.17:.46),a=.28+m,c=w-.28-m,h0=y0+(o.bas||0),h1=y1-(o.haut||0),d=-.16,or=un([OR,OR,'#a37117','#b07d20']);
  pan('or',b,0,a,y0,y1,d,or);pan('or',b,c,w,y0,y1,d,or);if(h0>y0)pan('or',b,a,c,y0,h0,d,or);if(h1<y1)pan('or',b,a,c,h1,y1,d,or);
  const r=rd(),s=un(STORE),q=r<(o.ferme??.42)?h0:r<.56?h0+(h1-h0)*(.3+rd()*.45):h1;
  if(q<h1)store(b,a,c,q,h1,d+.02,s);
  if(q>h0){const j=a+(c-a)*(w>2.75?.68:.55);pan('verre',b,a,j-.03,h0,q,d-.02,un(CIEL));pan('verre',b,j+.03,c,h0,q,d-.02,un(CIEL));pan('or',b,j-.03,j+.03,h0,q,d+.01,OR2);if(rd()<.4)pan('beton',b,a+.05,a+(c-a)*(.18+rd()*.2),h0+.03,q-.03,d-.012,un(['#b5b1a8','#a5a299','#9fa5a5']))}
 };
 const verreGarde=(p,q,y)=>{quad('garde',[p[0],y,p[1]],[q[0],y,q[1]],[q[0],y+1.02,q[1]],[p[0],y+1.02,p[1]],'#b9d3d8');beam([p[0],y+1.04,p[1]],[q[0],y+1.04,q[1]],.05,.04,ALU)};
 const paroi=(p,q,y0,y1,porte)=>{ // fond de loggia doré, porte vitrée
  const P=(f,y)=>[p[0]+(q[0]-p[0])*f,y,p[1]+(q[1]-p[1])*f],S=(m,a,b,h0,h1,c)=>quad(m,P(a,h0),P(b,h0),P(b,h1),P(a,h1),c);
  if(!porte){S('or',0,1,y0,y1,OR2);return}
  S('or',0,.1,y0,y1,OR2);S('or',.9,1,y0,y1,OR2);S('or',.1,.9,y1-.12,y1,OR2);S('verre',.1,.49,y0,y1-.12,un(CIEL));S('verre',.51,.9,y0,y1-.12,un(CIEL));S('or',.49,.51,y0,y1-.12,OR2)
 };
 const loggia=(b,y0,y1)=>{const F=2.3,A=b.at(.22,-.1,0),B=b.at(b.w-.22,-.1,0),C=b.at(b.w-.22,-F,0),D=b.at(.22,-F,0),f=q=>[q[0],q[2]],h=(q,y)=>[q[0],y,q[2]];
  quad('beton',h(A,y0),h(B,y0),h(C,y0),h(D,y0),BETON2);quad('beton',h(A,y1),h(B,y1),h(C,y1),h(D,y1),'#bfb198');paroi(f(A),f(D),y0,y1);paroi(f(B),f(C),y0,y1);paroi(f(D),f(C),y0,y1,true);
  verreGarde(f(b.at(.28,.02,0)),f(b.at(b.w-.28,.02,0)),y0)};
 // Angle ouvert, sans poteau : dalle en porte-à-faux, deux fonds dorés en retour.
 const angle=(b,c,y0,y1)=>{const A=b.a.p,O=b.b.p,B=c.b.p,Q=[A[0]+B[0]-O[0],A[1]+B[1]-O[1]],h=(q,y)=>[q[0],y,q[1]];
  quad('beton',h(A,y0),h(O,y0),h(B,y0),h(Q,y0),BETON2);quad('beton',h(A,y1),h(O,y1),h(B,y1),h(Q,y1),'#bfb198');paroi(A,Q,y0,y1,true);paroi(Q,B,y0,y1,true);
  verreGarde([A[0]+b.u*.28,A[1]+b.v*.28],O,y0);verreGarde(O,[B[0]-c.u*.28,B[1]-c.v*.28],y0)};
 // Une tranche de façade : planchers Y, dernier plafond, couronnement.
 const facade=(L,Y,o={})=>{
  const B=suite(L,o.ferme!==false),n=B.length;
  B.forEach((b,i)=>{
   const suiv=B[(i+1)%n],ouvert=!b.b.c,apres=!b.a.c;
   for(let k=0;k<Y.length-1;k++){const y0=Y[k],y1=Y[k+1]-(k===Y.length-2?o.linteau??.42:.42);if(ouvert)angle(b,suiv,y0,y1);else if(!apres)b.a.l?loggia(b,y0,y1):fenetre(b,y0,y1)}
   for(let k=1;k<Y.length-1;k++)bande('beton',b,Y[k]-.42,Y[k],.2,-.24,BETON);
   const h=Y.at(-1);if(o.linteau>.6){bande('beton',b,h-o.linteau,h-.5,.2,-.24,BETON);bande('beton',b,h-.5,h,.46,-.5,BETON)}else bande('beton',b,h-(o.linteau??.42),h,o.corniche??.2,-.24,BETON);
   if(b.a.c)poteau(b,Y[0],h-(o.linteau??.42))
  });
  return B
 };
 const N=[[46,42,0],[79.5,42],[131,42],[159.5,42],[211,42,1,'l'],[239.5,42],[291,42],[319.5,42],[371,42],[399.5,42],[451,42],[479.5,42],[531,42,1,'l'],[559.5,42],[611,42,1,'l'],[639.5,42],[691,42],[719.5,42],[771,42],[796,42,0]];
 const Est=[[804,73],[815,110],[825,148],[835,186,1,'l'],[845,223],[855,261],[865,298],[875,336],[885,373,1,'l'],[895,411],[905,448],[916,486],[926,523]];
 const courN=[[642,261],[604,250.5],[566.5,240.5,1,'l'],[529,230],[497,221],[482.5,220,1,'l'],[443.5,220],[404.5,220],[366,220,1,'l'],[327,220],[285,221]],courO=[[278,242,1,'l'],[264,278],[250,314],[236,350]];
 const Ouest=[[46,309.5],[46,270.5],[46,232],[46,193,1,'l'],[46,154],[46,115],[46,76]];
 // Étages 3 à 5, d'un seul tenant sur la place, la rue Centrale, la cour et la rue de la Gare.
 const Y=[17.69,20.52,23.33,26.12];
 facade([...N,...Est,[936,557,0],[898,566],[860,576],[823,586],[785,596],[744,607,0],[730,570],[717,534],[704,499],[691,462,1,'l'],[684,425],[684,386],[684,347,1,'l'],[684,308],[682,271,1,'l'],...courN,...courO,[222,389],[239,428,1,'l'],[254,468],[240,507],[228,543],[216,580],[206,610,0],[163.5,610],[124.5,610],[86,610],[46,610,0],[46,582],[46,543],[46,504],[46,465,1,'l'],[46,426],[46,387],[46,348,1,'l'],...Ouest],Y);
 // Sixième étage : le corps de la place et ses deux tours.
 const tourE=[...Est.slice(0,3),[835,187],[846,227,0],[808,237],[771,246],[734,257],[696,267],[682,271,0]],tourO=[[222,389,0],[200,383],[162,373],[124,365],[86,356],[46,347,0]];
 facade([...N,...tourE,...courN.map(q=>q[0]===566.5?q.slice(0,2):q),...courO,...tourO,...Ouest],[26.12,28.95],{corniche:.34});
 // Deux tours : 58,4 et 44,6 m (altitudes moins 372), dernier niveau plus haut, attique en retrait.
 const plain=L=>L.map(q=>q.slice(0,3));
 facade([[46,42,0],[79.5,42],[131,42],[159.5,42],[211,42],[236,42,0],[247,86],[257,123],[266,161],[276,198],[283,225,0],[277,243],[264,278],[250,315],[236,351],...tourO,...plain(Ouest)],[28.95,31.8,34.58,37.4,40.2,43.05,45.87,48.69,51.5,54.28,58.4],{linteau:1.12});
 facade([[525,42,0],[559.5,42],[611,42],[639.5,42],[691,42],[719.5,42],[771,42],[796,42,0],...tourE,[642,261],[604,250.5],[566.5,240.5],[529,230],[498,222,0],[503,191],[509,154],[514.5,115],[520,77]],[28.95,31.8,34.58,37.4,40.2,44.6],{linteau:1.12});
 // Deuxième étage, sous la grande corniche : tour complet, fenêtres de bureaux ; loggias au sud.
 const plein=L=>L.map(q=>[q[0],q[1],1]),Sud=[[898,566],[860,576],[823,586],[785,596],[747,606],[708,610.5],[669,611],[630,611],[591,611],[552.5,611],[513.5,611],[475,611],[436,611],[397,611],[358,611],[319.5,611],[280.5,611],[241,611],[202.5,611],[163.5,611],[124.5,611],[86,611]],loggiaSud=q=>[669,552.5,436,319.5].includes(q[0])?[q[0],q[1],1,'l']:q;
 const OuestBas=[[46,610],[46,582],[46,543],[46,504],[46,465],[46,426],[46,387],[46,348]];
 const niveau=(L,y0,y1,o={})=>{const B=suite(L,o.ferme!==false);for(const b of B){b.a.l?loggia(b,y0,y1):fenetre(b,y0,y1,{bas:.28,haut:.3,ferme:.6,m:b.w>4?.78:b.w<2.75?.17:.34});poteau(b,y0-(o.sous||0),y1)}return B};
 const tour2=niveau([...plein(N),...plein(Est),[936,557],...Sud.map(loggiaSud),...OuestBas,...plein(Ouest)],13.44,17.2);
 for(const b of tour2){bande('beton',b,12.97,13.44,.2,-.24,BETON);bande('beton',b,17.2,17.69,.46,-.24,BETON)}
 const interieur=[[684,272],[642,261],[604,250.5],[566.5,240.5],[529,230],[497,220],[482.5,220],[443.5,220],[404.5,220],[366,220],[327,220],[285,220],[278,242],[264,278],[250,314],[236,350],[222,391],[239,428],[258,467],[281,468],[320.5,469],[359,470],[398,471],[437,472.5],[476,474],[497,474],[511,472],[549.5,466],[588,459],[626,453],[664,447],[684,445],[684,425],[684,386],[684,347],[684,308]];
 for(const [a,b] of [[9.66,12.97],[13.44,17.2]])for(const q of niveau(interieur,a,b)){bande('beton',q,a-.46,a,.2,-.24,BETON);if(b>13)bande('beton',q,17.2,17.69,.4,-.24,BETON)}
 // Premier étage et rez-de-chaussée des rues Centrale et du Sablon, et du retour rue de la Gare.
 const rue1=[[815,110],...plein(Est.slice(2)),[936,557],...Sud.map(loggiaSud),...OuestBas];
 for(const b of niveau(rue1,9.66,12.97,{ferme:false}))bande('beton',b,9.2,9.66,.2,-.24,BETON);
 // ---- Lettres des enseignes : une planche commune, noms en lettres simples.
 const NOMS=['RAIFFEISEN','PARKING','Fleur de Pain','MOKHAAO THAI FOOD','Kiss the Ground','Ardentis','swisscom','Place de la Gare 1','Rue Centrale','Rue de la Gare'],HL=48,planche=canvas(512,HL*NOMS.length*2),pc=planche.getContext('2d'),larg=[];
 pc.textAlign='center';pc.textBaseline='middle';NOMS.forEach((n,i)=>{for(const k of [0,1]){pc.fillStyle=k?'#54463a':OR;pc.fillRect(0,(i*2+k)*HL,512,HL);pc.fillStyle='#f4efe4';pc.font=(n==='Fleur de Pain'?'italic ':'bold ')+'30px Arial';pc.fillText(n,256,(i*2+k+.52)*HL);larg[i]=min(500,pc.measureText(n).width+24)}});
 const texte=new T.CanvasTexture(planche);texte.colorSpace=T.SRGBColorSpace;texte.anisotropy=8;M.lettres=mat('Enseignes de l’îlot',{map:texte,roughness:.7});
 const enseigne=(nom,p,q,y0,y1,vertical)=>{ // de p à q, lettres sur fond doré ; verticale : potence brune, lisible des deux côtés
  const i=NOMS.indexOf(nom)*2+(vertical?1:0),n=NOMS.length*2,e=larg[i>>1]/1024,v0=1-(i+1)/n+.002,v1=1-i/n-.002,u0=.5-e,u1=.5+e,P=(q,y)=>[q[0],y,q[1]];
  quad('lettres',P(p,y0),P(q,y0),P(q,y1),P(p,y1),'#ffffff',vertical?[[u1,v1],[u1,v0],[u0,v0],[u0,v1]]:[[u1,v0],[u0,v0],[u0,v1],[u1,v1]])};
 const surMur=(b,nom,y,h=.42,s=b.w/2)=>{const l=min(b.w-.7,larg[NOMS.indexOf(nom)]/HL*h);enseigne(nom,...[s-l/2,s+l/2].map(t=>{const q=b.at(t,-.05,0);return [q[0],q[2]]}),y,y+h)};
 const potence=(b,s,nom,y0,y1,o=.12)=>{for(const e of [-.035,.035]){const p=b.at(s+e,o,0),q=b.at(s+e,o+.5,0);e<0?enseigne(nom,[p[0],p[2]],[q[0],q[2]],y0,y1,true):enseigne(nom,[q[0],q[2]],[p[0],p[2]],y0,y1,true)}for(const y of [y0+.2,y1-.2])beam(b.at(s,0,y),b.at(s,o,y),.04,.04,BRUN)};
 // Devanture : soubassement, vitrine ou porte coulissante, bandeau doré.
 const vitrine=(b,haut,d,type='v',marge=.3)=>{
  const w=b.w,g=Math.min(sol(...[b.at(0,.8,0)].map(q=>[q[0],q[2]])[0]),sol(...[b.at(w,.8,0)].map(q=>[q[0],q[2]])[0])),G=g-.35,y=g+(type==='p'?.02:.46),t=min(haut-.55,g+(type==='p'?2.5:2.98)),a=marge,c=w-marge;
  pan('or',b,0,a,G,haut,d,OR);pan('or',b,c,w,G,haut,d,OR);pan('or',b,a,c,G,y,d,OR2);if(t<haut)pan('or',b,a,c,t,haut,d,OR);
  const n=type==='p'?(w>3.6?4:2):w>3.6?2:1;for(let i=0;i<n;i++){const s0=a+(c-a)*i/n,s1=a+(c-a)*(i+1)/n;pan('verre',b,s0,s1,y,t,d-.008,un(['#2b3a43','#33454f','#273339']));if(i)pan('or',b,s0-.035,s0+.035,y,t,d+.02,OR2)}
  return {g,t}
 };
 const banne=(b,g)=>{const y=g+3.35,A=b.at(.32,.1,y),B=b.at(b.w-.32,.1,y),C=b.at(b.w-.32,1.15,y-.62),D=b.at(.32,1.15,y-.62);quad('beton',A,B,C,D,'#a39d94');quad('beton',D,C,[C[0],C[1]-.16,C[2]],[D[0],D[1]-.16,D[2]],'#968f86')};
 {const portes={875:'h',885:'p',855:'p',46:0},B=suite(rue1,false);B.forEach((b,i)=>{
   const [x,y]=rue1[i],garage=x===747,porte=x===855||x===885||x===875&&y===336||y===566||x===436||x===552.5||x===669||x===46&&y===387;
   if(garage)return;if(x===845)return poteauRue(b,i);
   if(x===785){pan('or',b,0,b.w*.44,5,9.2,-.14,OR);return poteauRue(b,i)}
   const r=vitrine(b,9.2,-.14,porte?'p':'v');if(!porte&&(x===46&&y>400||y===611&&x<290||x>890&&y>400))banne(b,r.g);
   poteauRue(b,i)
  });
  function poteauRue(b){const q=b.at(0,.6,0);poteau(b,sol(q[0],q[2])-.4,9.2)}
  const trouve=(x,y)=>B[rue1.findIndex(q=>q[0]===x&&q[1]===y)],e=(x,y,nom)=>{const b=trouve(x,y);if(b)surMur(b,nom,8.72,.36)};
  e(885,373,'Ardentis');e(916,486,'swisscom');e(46,504,'Kiss the Ground');e(875,336,'Rue Centrale')}
 // ---- Portique : mur doré en retrait de 5,4 m, poteaux de béton sur deux niveaux, plafond clair, suspensions.
 {const L=[[80,310],[80,270.5],[80,232],[80,193],[80,154],[80,115],[80,101],[131,101],[159.5,101],[211,101],[239.5,101],[291,101],[319.5,101],[371,101],[399.5,101],[451,101],[479.5,101],[531,101],[559.5,101],[611,101],[639.5,101],[691,101],[719.5,101],[773,101],[773,110],[815,110]],B=suite(L,false),porte=new Set(['80,309','80,232','211,101','291,101','451,101','531,101','559.5,101','639.5,101','773,110','80,310']);
  B.forEach((b,i)=>{
   const [x,y]=L[i],court=b.w<1.4,p=porte.has(x+','+y);
   if(court){pan('or',b,0,b.w,5,12.97,0,OR);return}
   const r=vitrine(b,9.3,0,p?'p':'v',.42),m=b.w>4?.85:b.w<2.75?.45:.6;fenetre({...b,at:(s,o,h)=>b.at(s,o+.16,h)},9.3,12.97,{bas:.35,haut:.42,m:m-.28,ferme:.75});
   for(const s of [.2,b.w-.2])boite('or',b,s-.06,s+.06,0,.07,r.g-.3,12.97,OR2,false);boite('or',b,0,b.w,0,.05,9.12,9.24,OR2);
   if(x===559.5)surMur({...b,at:(s,o,h)=>b.at(s,o+.12,h)},'PARKING',r.g+2.66,.4);if(x===639.5)surMur({...b,at:(s,o,h)=>b.at(s,o+.12,h)},'Place de la Gare 1',r.g+2.66,.36);if(x===531||x===451)surMur({...b,at:(s,o,h)=>b.at(s,o+.12,h)},'Fleur de Pain',r.g+2.62,.36);if(x===80&&y===232)surMur({...b,at:(s,o,h)=>b.at(s,o+.12,h)},'Rue de la Gare',r.g+2.66,.34);
   if(x===773)surMur({...b,at:(s,o,h)=>b.at(s,o+.12,h)},'RAIFFEISEN',r.g+2.7,.42);
   if(x===719.5)potence(b,.25,'RAIFFEISEN',r.g+3.5,r.g+6);if(x===479.5)potence(b,.25,'Fleur de Pain',r.g+3.5,r.g+6);if(x===131)potence(b,.25,'MOKHAAO THAI FOOD',r.g+3.4,r.g+6.2);
   // Suspensions : tube noir, cylindre de verre.
   if(y===101&&b.w>4||x===80&&i%2===0){const q=b.at(b.w/2,y===101?2.7:1.5,0),h=9.9;beam([q[0],12.97,q[2]],[q[0]+.001,h+1.3,q[2]],.02,.02,'#1f2122');pole([q[0],h+.62,q[2]],.7,.2,'#26282a');pole([q[0],h,q[2]],.62,.17,'#f3e6c4')}
   // Bacs de bois à petits conifères de part et d'autre des portes, tables relevées sur photo.
   if(p&&y===101&&[211,451,531].includes(x))for(const s of [-.45,b.w+.45]){const q=b.at(s,.42,0),g=sol(q[0],q[2]);boite('beton',{at:(t,o,h)=>b.at(s+t,o,h)},-.5,.5,.18,.62,g,g+.36,'#a87b4e');for(const e of [-.3,0,.3]){const [u,,v]=b.at(s+e,.4,0);for(const [h,r] of [[.36,.24],[.55,.19],[.74,.11]])pole([u,g+h,v],.22,r,un(['#3f6135','#4a6c3c']))}terraceObstacles.push([q[0],q[2],.5])}
   if([239.5,399.5].includes(x))for(const s of [1.1,3.1]){const q=b.at(s,1.05,0),g=sol(q[0],q[2]);pole([q[0],g,q[2]],.03,.5,'#26282a');pole([q[0],g,q[2]],.72,.09,'#26282a');quad('beton',b.at(s-.36,.7,g+.75),b.at(s+.36,.7,g+.75),b.at(s+.36,1.4,g+.75),b.at(s-.36,1.4,g+.75),'#c89a62');for(const e of [-.72,.72]){const c=b.at(s+e,1.05,0);for(const [i,j] of [[-.17,-.17],[.17,-.17],[.17,.17],[-.17,.17]])pole([c[0]+i,g,c[2]+j],.45,.03,'#1f2122');beam([c[0]-.2,g+.47,c[2]],[c[0]+.2,g+.47,c[2]],.4,.04,'#26282a');const d=b.at(s+e*1.27,1.05,0);beam(b.at(s+e*1.27,.86,g+.72),b.at(s+e*1.27,1.24,g+.72),.03,.42,'#26282a')}terraceObstacles.push([q[0],q[2],.62])}
  });
  for(const [x,y] of [...N,[804,73],...Ouest,[46,348]]){const p=ilotMonde(x,y),g=sol(...p),b=suite([[x,y],y<43?[x+30,y]:x>700?[x+8,y+30]:[x,y-30]],false)[0];if(x===46&&y===348)continue;boite('beton',b,-.29,.29,-.3,.3,g-.4,12.97,BETON,false);terraceObstacles.push([...p,.36])}
  nappe('dalle',monde([[43,38],[800,38],[813,88],[815,110],[773,110],[773,101],[80,101],[80,312],[43,348]]),12.96,'#c3b59b')}
 // ---- Cour : murs crépis en retrait, poteaux, plafonds, passages et leurs grilles.
 {const mur=(L,c,o={})=>{const B=suite(L,false);B.forEach((b,i)=>{const p=o.portes?.includes(i);pan('beton',b,0,b.w,5,9.2,0,c);if(p){const s=b.w/2,g=sol(...[b.at(s,.5,0)].map(q=>[q[0],q[2]])[0]);pan('or',b,s-.75,s+.75,g-.05,g+2.5,.03,OR2);for(const e of [-1,1])pan('verre',b,s+(e<0?-.68:.04),s+(e<0?-.04:.68),g+.06,g+2.42,.05,'#33454f')}})};
  const C='#b7a586',PS='#b08a48';
  mur([[848,222],[720,262]],PS);mur([[720,262],[660,240],[497,202],[270,202],[262,228],[215,347]],C,{portes:[0,2,4]});mur([[215,347],[80,310]],PS);
  mur([[46,348],[195,384]],PS);mur([[195,384],[212,418],[233,457],[250,487],[497,492],[703,462],[703,300]],C,{portes:[1,3,5]});mur([[703,300],[857,260]],PS);
  for(const [x,y] of interieur){if(x===285||x===684&&y===272)continue;const p=ilotMonde(x,y),g=sol(...p),b=suite([[x,y],[x+20,y]],false)[0];boite('beton',b,-.24,.24,-.24,.24,g-.3,9.2,BETON,false);terraceObstacles.push([...p,.3])}
  nappe('dalle',monde([[80,310],[215,347],[262,228],[270,202],[497,202],[660,240],[720,262],[848,222],[857,260],[703,300],[703,462],[497,492],[250,487],[233,457],[212,418],[195,384],[46,348],[43,320]]),9.19,'#bfb093',[monde([[285,223],[225,391],[260,464],[497,471],[680,442],[680,273],[497,223]])]);
  // Grilles dorées, vantaux ouverts contre le mur.
  for(const [a,b] of [[[195,346],[160,337]],[[186,378],[150,369]],[[724,266],[762,254]],[[716,291],[752,282]]]){const p=ilotMonde(...a),q=ilotMonde(...b),g=min(sol(...p),sol(...q)),P=(f,y)=>[p[0]+(q[0]-p[0])*f,g+y,p[1]+(q[1]-p[1])*f];for(const y of [.12,2.75])beam(P(0,y),P(1,y),.06,.06,OR2);for(let i=0;i<=16;i++)beam(P(i/16,.1),[P(i/16,0)[0]+.001,g+2.75,P(i/16,0)[2]],.035,.035,OR);for(let i=0;i<=4;i++)terraceObstacles.push([P(i/4,0)[0],P(i/4,0)[2],.12])}
  // Trois jardins bordés de béton, bancs de bois, bornes lumineuses, aire de jeu.
  const jardins=[[[347,250],[457,250],[438,310],[322,362],[287,322]],[[284,390],[408,374],[462,389],[468,419],[415,445],[285,442]],[[570,270],[651,363],[648,403],[603,433],[568,419],[543,285]]];
  jardins.forEach((L,n)=>{const p=monde(L),g=Math.max(...p.map(q=>sol(...q))),H=.38;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];beam([a[0],g+H/2-.05,a[1]],[b[0],g+H/2-.05,b[1]],.22,H+.1,'#cdc5b4')}
   const m=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];quad('beton',[a[0],g+H-.06,a[1]],[b[0],g+H-.06,b[1]],[m[0],g+.8,m[1]],[m[0],g+.8,m[1]],i%2?'#4b3d2c':'#524332')}
   ailesPleines.push([p.flat(),1]);
   for(let i=0;i<26;i++){const j=Math.floor(rd()*p.length),f=.12+rd()*.72,k=rd(),a=p[j],b=p[(j+1)%p.length],x=m[0]+(a[0]+(b[0]-a[0])*k-m[0])*f,z=m[1]+(a[1]+(b[1]-a[1])*k-m[1])*f;touffe(x,g+H+.35*(1-f),z,.3+rd()*.32,.35+rd()*.5)}
   for(const i of [0,2])if(p[i+1]){const a=p[i],b=p[i+1],l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,s=l*.3;for(let k=0;k<5;k++)beam([a[0]+u*s+v*(.1*k-.2),g+H+.1,a[1]+v*s-u*(.1*k-.2)],[a[0]+u*(s+2.4)+v*(.1*k-.2),g+H+.1,a[1]+v*(s+2.4)-u*(.1*k-.2)],.08,.05,un(['#8d6844','#9a7450']))}
   for(const i of [1,3]){const q=p[i],x=q[0]+(m[0]-q[0])*.12,z=q[1]+(m[1]-q[1])*.12;pole([x,g+H-.1,z],.95,.13,'#2b2d2e');pole([x,g+H+.5,z],.24,.135,'#f3e6c4')}});
  {const q=ilotMonde(482,335),g=sol(...q);for(let i=0;i<20;i++){const a=i*tau/20,b=(i+1)*tau/20;beam([q[0]+cos(a)*1,g+.2,q[1]+sin(a)*1],[q[0]+cos(b)*1,g+.2,q[1]+sin(b)*1],.2,.4,'#c9b48c')}ailesPleines.push([Array.from({length:12},(_,i)=>[q[0]+cos(i*tau/12)*1.1,q[1]+sin(i*tau/12)*1.1]).flat(),.5]);
   const J=[[507,314],[518,331],[512,350],[508,374]].map(p=>ilotMonde(...p)),ht=[2.1,1.7,2.3,1.4];J.forEach((p,i)=>{pole([p[0],sol(...p),p[1]],ht[i],.13,'#9a7450');terraceObstacles.push([...p,.16]);if(i)beam([J[i-1][0],g+ht[i-1]*.8,J[i-1][1]],[p[0],g+ht[i]*.8,p[1]],.1,.1,'#a8825a')})}}
 // ---- Rampe du parking souterrain, rue du Sablon.
 {const B=suite([[768,602],[766,556],[707,552],[706,611]],false),g=sol(...ilotMonde(737,612));B.forEach((b,i)=>{if(i===1){pan('beton',b,0,b.w,g-1.2,9.2,0,'#6f6b64');pan('verre',b,.4,b.w-.4,g-.2,g+2.6,.03,'#15181a')}else pan('or',b,0,b.w,g-.4,9.2,0,i?OR2:OR)});nappe('dalle',monde([[768,604],[766,556],[707,552],[706,611]]),9.15,'#cfc3ae');
  const p=ilotMonde(712,608),q=ilotMonde(764,601);beam([p[0],g+2.75,p[1]],[q[0],g+2.75,q[1]],.12,.4,'#2b5c9e')}
 // ---- Toitures (SWISSIMAGE) : gravier, toiture rousse sur le corps bas, panneaux, attiques.
 {const plat=(L,y,c)=>nappe('dalle',monde(L),y,c);
  plat([[232,42],[528,42],[497,222],[283,222]],29.3,'#7a4f39');plat([[230,38],[262,464],[497,471],[680,442],[744,609],[206,612]].slice(1),17.95,'#7f563f');plat([[46,348],[222,389],[256,466],[206,610],[46,610]],26.45,'#8b867e');plat([[846,227],[936,557],[744,607],[684,442],[682,271]],26.45,'#8b867e');
  const TO=[[46,42],[236,42],[283,225],[222,389],[46,347]],TE=[[525,42],[796,42],[846,227],[682,271],[498,222]];plat(TO,58.1,'#96918a');plat(TE,44.3,'#96918a');
  // Acrotère du corps bas, côté place et côté cour, et des deux ailes.
  for(const [L,y0,y1] of [[[[236,42],[525,42]],28.95,29.62],[[[498,221],[285,221]],28.95,29.62],[[[846,227],[936,557],[744,607],[684,442],[682,271]],26.12,26.85],[[[222,389],[256,466],[206,610],[46,610],[46,347]],26.12,26.85],[[[744,607],[708,611],[206,611]],17.69,18.15],[[[256,466],[497,473],[684,444]],17.69,18.15]])for(const b of suite(L,false))bande('beton',b,y0,y1,.42,-.45,BETON);
  for(const [L,y0,y1,box] of [[[[75,70],[215,70],[254,225],[205,355],[75,325]],58.1,61.35,[[176,220],2.2]],[[[550,70],[774,70],[811,205],[679,242],[529,202]],44.3,47.15,[[694,166],3]]]){for(const b of suite(L)){pan('beton',b,0,b.w,y0,y1,0,'#ab9672');bande('beton',b,y1-.25,y1,.12,-.2,BETON)}plat(L,y1-.02,'#8b867e');
   const [[cx,cy],r]=box,p=ilotMonde(cx,cy);beam([p[0]-r,y1+.6,p[1]],[p[0]+r,y1+.6,p[1]],r*1.7,1.3,'#b3a894')}
  const champ=(x0,y0,x1,y1,h,poly)=>{for(let y=y0;y<y1;y+=26)for(let x=x0;x<x1;x+=18.5){const q=[[x,y],[x+17.6,y],[x+17.6,y+22],[x,y+22]];if(!q.every(p=>ilotDans(poly,...p)))continue;const p=monde(q);quad('verre',[p[0][0],h+.35,p[0][1]],[p[1][0],h+.35,p[1][1]],[p[2][0],h+.18,p[2][1]],[p[3][0],h+.18,p[3][1]],(x+y)%3?'#17202c':'#1c2735')}};
  champ(86,81,250,330,61.35,[[84,78],[208,78],[246,225],[200,345],[84,318]]);champ(556,81,800,215,47.15,[[556,78],[768,78],[802,200],[679,232],[540,198]]);champ(53,398,230,600,26.45,[[50,396],[214,402],[240,466],[196,602],[50,602]]);champ(690,300,925,590,26.45,[[692,316],[846,280],[922,548],[748,596],[692,440]])}
 // ---- Marches de la place : bord de pierre claire, volées de béton, mains courantes, bacs.
 {const P=(t,d,y)=>stationPoint(t,d,y),E=ILOT.bord,dir=[];
  for(let i=1;i<E.length;i++){const [a,b]=E[i-1],[c,e]=E[i],L=hypot(c-a,e-b);dir.push([(c-a)/L,(e-b)/L,L])}
  const nor=(i,k)=>{const [u,v]=dir[i],j=k?i+1:i-1,q=dir[j],seul=!q||[1,3].includes(i)||[1,3].includes(j);if(seul)return [-v,u];const m=[-v-q[1],u+q[0]],l=hypot(...m),c=(m[0]*-v+m[1]*u)/l;return [m[0]/l/c,m[1]/l/c]};
  for(let i=0;i<dir.length;i++){
   const [a,b,h]=E[i],[c,e,k]=E[i+1],n0=nor(i,0),n1=nor(i,1),n=max(2,Math.ceil(dir[i][2]/1.2)),Q=(f,o,y)=>P(a+(c-a)*f+(n0[0]+(n1[0]-n0[0])*f)*o,b+(e-b)*f+(n0[1]+(n1[1]-n0[1])*f)*o,y),H=f=>h+(k-h)*f,bas=(f,o)=>{const [x,,z]=Q(f,o,0),[t,d]=stationLocal(x,z);return ilotBas(t,d)};
   for(let j=0;j<n;j++){const f=j/n,g=(j+1)/n;
    // Reprise de la place jusqu'au bord, au même niveau que les joueurs.
    const y=(f,o)=>{const [x,,z]=Q(f,o,0);return H(f)+(groundY(x,z)-H(f))*clamp(-o/ILOT.recul,0,1)**4+.03};
    const S=[-ILOT.recul,-3.4,-2.2,-1,-.32];for(let q=1;q<S.length;q++){const A=[Q(f,S[q-1],y(f,S[q-1])),Q(g,S[q-1],y(g,S[q-1])),Q(g,S[q],y(g,S[q])),Q(f,S[q],y(f,S[q]))];quad('sol',...A,'#c1b8ac',A.map(p=>[p[0]/10.75,p[2]/10.75]))}
    if(!ILOT.volees.includes(i))continue;
    quad('dalle',Q(f,-.32,H(f)+.015),Q(g,-.32,H(g)+.015),Q(g,.02,H(g)+.015),Q(f,.02,H(f)+.015),'#b9b4a8');
    for(let m=0;m<7;m++){const o=m*ILOT.giron,y0=q=>max(bas(q,o),H(q)-ILOT.contremarche*(m+1)),y1=q=>m?max(bas(q,o),H(q)-ILOT.contremarche*m):H(q)+.015;if(y1(f)-bas(f,o)<.02&&y1(g)-bas(g,o)<.02)break;
     quad('dalle',Q(f,o+.02,y0(f)-.02),Q(g,o+.02,y0(g)-.02),Q(g,o+.02,y1(g)),Q(f,o+.02,y1(f)),'#6e6a62');
     if(y0(f)>bas(f,o)+.02||y0(g)>bas(g,o)+.02)quad('dalle',Q(f,o+.02,y0(f)+.006),Q(g,o+.02,y0(g)+.006),Q(g,o+ILOT.giron+.02,y0(g)+.006),Q(f,o+ILOT.giron+.02,y0(f)+.006),'#918c82')}
   }
   // Mains courantes en inox : aux extrémités des volées et tous les cinq mètres environ (photo de la volée est).
   if(ILOT.volees.includes(i)&&i!==5){const L=dir[i][2],m=max(1,Math.round(L/5.3));for(let j=i===6?1:0;j<=m-(i===4?1:0);j++){const f=clamp(j/m,.25/L,1-.25/L),pas=max(1,Math.round((H(f)-bas(f,1))/ILOT.contremarche)),o=pas*ILOT.giron+.1,A=Q(f,-.12,H(f)),B=Q(f,o,bas(f,o));pole(A,.95,.045,ALU);pole(B,.95,.045,ALU);beam([A[0],A[1]+.95,A[2]],[B[0],B[1]+.95,B[2]],.045,.045,ALU);terraceObstacles.push([A[0],A[2],.06],[B[0],B[2],.06])}}
  }
  for(const [t0,d0,t1,d1] of ILOT.bacs){const c=[[t0,d0],[t1,d0],[t1,d1],[t0,d1]],[m,q]=[(t0+t1)/2,(d0+d1)/2],h=d0<30?6.98:ilotBordure(m,45.7)[1]+.1,w=c.map(([t,d])=>{const [x,,z]=P(t,d,0);return [x,z]});
   for(let i=0;i<4;i++){const a=w[i],b=w[(i+1)%4],g=min(ilotBas(...c[i]),ilotBas(...c[(i+1)%4]),h-.3)-.2;beam([a[0],(h+g)/2,a[1]],[b[0],(h+g)/2,b[1]],.2,h-g,'#a8a294')}
   nappe('dalle',w,h-.05,'#43392b');ailesPleines.push([w.flat(),h-min(...c.map(p=>ilotBas(...p)))]);
   for(let i=0;i<14;i++){const [x,,z]=P(t0+.45+rd()*(t1-t0-.9),d0+.4+rd()*(d1-d0-.8),0);touffe(x,h-.06,z,.3+rd()*.2,.3+rd()*.35)}}
  // Tuteurs de bois des jeunes arbres (photo).
  for(const [t,d] of [[20.2,46.1],[36.9,46.3],[5.6,45.75]]){const h=ilotBordure(t,45.7)[1];for(const [i,j] of [[-.55,-.4],[.55,-.4],[.55,.4],[-.55,.4]])pole(P(t+i,d+j,h),1.5,.09,'#c69f6c');for(const y of [1.25,1.45])for(const j of [-.4,.4])beam(P(t-.6,d+j,h+y),P(t+.6,d+j,h+y),.03,.12,'#cda775')}}
 const poser=nom=>{
  for(const [k,g] of Object.entries(lots)){if(!M[k].map)delete g.uv;const m=displayBlock(buffer(g),M[k]);m.name=M[k].name;if(['garde','sol','dalle','balustre','barreaux'].includes(k))m.userData.noShadow=true;delete lots[k]}
  for(const [k,a] of pieces){displayBlock(buffer(a),streetMat).name='Détails · '+nom;pieces.delete(k)}
 };
 poser('Îlot Sud');
 Object.assign(atelierFacades,{quad,pan,boite,bande,suite,nappe,un,rd,M,mat,poser})
}
