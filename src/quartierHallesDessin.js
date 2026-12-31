// Quartier des Halles : façades. Sources et repères : src/quartierHalles.js. Aides : src/ilotSudDessin.js (atelierFacades).
// Estimé : position des stores et des rideaux ; la petite trémie du parking dans le passage n'est qu'un garde-corps.
{
 const {quad,pan,boite,bande,suite,nappe,un,rd,M,mat,poser}=atelierFacades,W=(t,d)=>{const [x,,z]=stationPoint(t,d,0);return [x,z]};
 const motif=(n,m,peindre,o={})=>{const s=canvas(n,m),c=s.getContext('2d');peindre(c);const t=new T.CanvasTexture(s);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
 // Béton à nervures verticales (dix par mètre), garde-corps à barreaux, balustres blancs taillés en pointe.
 M.nerve=mat('Béton nervuré',{roughness:.95,map:motif(64,8,c=>{c.fillStyle='#fff';c.fillRect(0,0,64,8);for(let i=0;i<8;i++){c.fillStyle='#c9c5be';c.fillRect(i*8+5,0,2,8);c.fillStyle='#e2ded8';c.fillRect(i*8+3,0,2,8)}})});
 M.barreaux=mat('Barreaudage',{roughness:.6,alphaTest:.5,map:motif(128,128,c=>{c.clearRect(0,0,128,128);c.fillStyle='#fff';for(let i=0;i<8;i++)c.fillRect(i*16+6,0,4,128);c.fillRect(0,0,128,7);c.fillRect(0,116,128,6)})});
 M.balustre=mat('Balustrade de béton',{roughness:.95,alphaTest:.5,map:motif(128,128,c=>{c.clearRect(0,0,128,128);c.fillStyle='#fff';for(let i=0;i<5;i++){const x=i*25.6+3;c.beginPath();c.moveTo(x,128);c.lineTo(x,26);c.lineTo(x+7.5,8);c.lineTo(x+15,26);c.lineTo(x+15,128);c.fill()}c.fillRect(0,0,128,14)})});
 const CLAIR='#978a76',BRUN='#665747',DALLE='#918e86',NOIR='#2a2b2c',ROSE='#75655d',BLANC='#a19c91',VERRE=['#33414a','#3e4d57','#2b363e','#4a5a63'],STORE=['#3f4143','#55585a','#6c6e6f'];
 const S=(L,f=true)=>suite(L,f,W),uv=(s0,s1,y0,y1,k=.8)=>[[s0/k,y0/k],[s1/k,y0/k],[s1/k,y1/k],[s0/k,y1/k]];
 // Devantures déjà posées par src/commerces.js : [début, fin] le long d'une façade.
 const occupe=b=>(mesures.commerces?.d||[]).flatMap(q=>{const x=q[0]-b.a.p[0],z=q[1]-b.a.p[1],s=x*b.u+z*b.v,o=x*b.v-z*b.u;return abs(o)<.9&&s>0&&s<b.w&&q[2]*b.v-q[3]*b.u>.7?[[s-q[4]/2-.15,s+q[4]/2+.15]]:[]}),libre=(L,a,b)=>!L.some(([p,q])=>a<q&&b>p);
 const vitre=(b,s0,s1,y0,y1,o,n=1)=>{const rez=y0<9;for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,c=s0+(s1-s0)*(i+1)/n,r=rd(),h=rez&&r>.08?y1:r<.3?y0:r<.5?y0+(y1-y0)*(.25+rd()*.5):y1;if(h<y1)pan('store',b,a,c,h,y1,o,un(STORE),[[0,h*1.6],[1,h*1.6],[1,y1*1.6],[0,y1*1.6]]);if(h>y0){pan('verre',b,a,c,y0,h,o,un(VERRE));if(!rez&&rd()<.3)pan('beton',b,a+.08,a+(c-a)*(.25+rd()*.3),y0+.04,h-.04,o+.012,un(['#8f8c84','#807d76']))}pan('beton',b,a-.04,a+.04,y0,y1,o+.03,NOIR)}pan('beton',b,s1-.04,s1+.04,y0,y1,o+.03,NOIR)};
 // Pilier plié : deux pans nervurés qui se rejoignent en arête.
 const pli=(b,s0,s1,y0,y1,c,e=.26)=>{const m=(s0+s1)/2;for(const [p,q,i,j] of [[s0,m,.02,e],[m,s1,e,.02]])quad('nerve',b.at(p,i,y0),b.at(q,j,y0),b.at(q,j,y1),b.at(p,i,y1),c,uv(p,q,y0,y1));
  quad('beton',b.at(s0,.02,y1),b.at(m,e,y1),b.at(s1,.02,y1),b.at(m,-.1,y1),DALLE)};
 const creux=(b,s0,s1,y0,y1,f,c)=>{for(const s of [s0,s1])quad('beton',b.at(s,-f,y0),b.at(s,.02,y0),b.at(s,.02,y1),b.at(s,-f,y1),c);for(const y of [y0+.01,y1-.01])quad('dalle',b.at(s0,-f,y),b.at(s1,-f,y),b.at(s1,.02,y),b.at(s0,.02,y),y<y1-.1?'#8d8a83':'#a8a49b')};
 const garde=(b,s0,s1,y,o=.05)=>pan('barreaux',b,s0,s1,y+.04,y+1.04,o,NOIR,[[s0,0],[s1,0],[s1,1],[s0,1]]);
 // ---- Bâtiment 1. Un module de 6,55 m : une vitrine au rez, deux portes-fenêtres aux étages courants, une loggia au quatrième.
 const brune=(L,k0,k1)=>{const Y=HALLES.niveauxBruns;for(const b of S(L)){
  const n=max(1,Math.round(b.w/6.55)),p=b.w/n,pris=occupe(b);
  for(let k=k0;k<k1;k++){
   const y0=Y[k],y1=Y[k+1]-.24,c=k<2?CLAIR:BRUN;
   if(k)bande('beton',b,y0-.24,y0,.33,-.35,DALLE);
   if(b.w<4.4){pan('nerve',b,0,b.w,k?y0:4.6,y1,.02,c,uv(0,b.w,y0,y1));continue}
   if(!k)pan('beton',b,0,b.w,4.6,y1,-.36,'#5d5850');
   let s=0;const baies=[];
   for(let i=0;i<n;i++){const m=(i+.5)*p,l=min(4.5,p-1.9);if(k===0||k>3)baies.push([m-l/2,m+l/2]);else for(const e of [-.25,.25])baies.push([m+e*p-.69,m+e*p+.69])}
   for(const [a,z] of [...baies,[b.w,0]]){if(k||libre(pris,s,a))pli(b,s,a,k?y0:4.6,y1,c,k?.26:.2);else pan('nerve',b,s,a,4.6,y1,.01,c,uv(s,a,4.6,y1));s=z}
   for(const [a,z] of baies){
    if(!k){if(libre(pris,a,z)){creux(b,a,z,4.6,y1,.3,CLAIR);pan('beton',b,a,z,y1-.75,y1,-.24,NOIR);vitre(b,a,z,5.7,y1-.75,-.28,3)}else{ // baie en partie prise par une devanture : vitrer ce qui reste
     let q=a;for(const [m,n] of [...pris.filter(([m,n])=>n>a&&m<z).sort((m,n)=>m[0]-n[0]),[z,z]]){const f=min(m,z);if(f-q>1.3){creux(b,q,f,4.6,y1,.3,CLAIR);pan('beton',b,q,f,y1-.75,y1,-.24,NOIR);vitre(b,q,f,5.7,y1-.75,-.28,f-q>2.6?2:1)}else if(f>q)pan('nerve',b,q,f,4.6,y1,.01,CLAIR,uv(q,f,4.6,y1));if(n>m)pan('nerve',b,max(m,a),min(n,z),9.4,y1,.01,CLAIR,uv(m,n,9.4,y1));q=max(q,n)}}
    continue}
    const f=k===4?1.75:.32;creux(b,a,z,y0,y1,f,c);vitre(b,a,z,y0+.02,y1-.02,-f,k>3?3:1);garde(b,a,z,y0)}
  }
  if(k1===6)bande('beton',b,Y[6]-.24,Y[6]+.12,.36,-.5,DALLE)
 }};
 brune(HALLES.aileO,0,2);brune(HALLES.aileN,0,2);brune(HALLES.brun,2,6);
 const plan=L=>L.map(q=>W(...q));
 nappe('dalle',plan([[89.01,34.13],[102.81,31.14],[106.24,47.33],[94.59,49.85],[93.37,44.19]]),13.58,'#a8a296');nappe('dalle',plan(HALLES.brun),25.84,'#7c523c');
 {const [x,z]=W(98.9,35.6),[u,v]=W(100.6,43),y=groundY(x,z),b=S([[97.4,35.9],[100.3,35.2],[101.9,42.6],[99,43.2]]);for(const q of b){garde(q,0,q.w,y,0);boite('beton',q,0,q.w,-.12,0,y-.2,y+.12,DALLE)}nappe('dalle',plan([[97.4,35.9],[100.3,35.2],[101.9,42.6],[99,43.2]]),y+.02,'#1d1e1f');ailesPleines.push([[[97.4,35.9],[100.3,35.2],[101.9,42.6],[99,43.2]].flatMap(q=>W(...q)),1.05])}
 // ---- Bâtiment 2. Balustrades filantes, façade sombre en retrait ; l'école a des bandeaux pleins et des vitrages affleurants.
 {const Z=HALLES.niveauxBlancs,B=S(HALLES.blanc),ecole=i=>[2,3,4].includes(i);
  const fond=(b,o,y0,y1)=>{const a=-b.k0*o,z=b.w+b.k1*o,n=max(1,Math.round((z-a)/1.6));vitre(b,a,z,y0,y1,o,n)};
  B.forEach((b,i)=>{for(let k=1;k<5;k++){const y=Z[k],h=Z[k+1]-.36,o=ecole(i)?-.34:-1.15,nerve=(y0,y1,e)=>{const P=(f,h)=>b.at(f?b.w+b.k1*e:-b.k0*e,e,h);quad('nerve',P(0,y0),P(1,y0),P(1,y1),P(0,y1),BLANC,uv(0,b.w,y0,y1))};
    bande('beton',b,y-.36,y,.08,o-.1,BLANC);fond(b,o,y+.02,h);
    if(ecole(i)){nerve(y,y+.92,.06);bande('beton',b,y+.9,y+1,.1,-.3,BLANC)}
    else{const P=(f,h)=>b.at(f?b.w+b.k1*.04:-b.k0*.04,.04,h);quad('balustre',P(0,y),P(1,y),P(1,y+.98),P(0,y+.98),BLANC,[[0,0],[b.w/.95,0],[b.w/.95,1],[0,1]]);bande('beton',b,y+.94,y+1.04,.09,-.08,BLANC);
     const n=max(1,Math.round(b.w/6.6));for(let j=1;j<n;j++){const s=b.w*j/n;quad('beton',b.at(s,o,y),b.at(s,-.1,y),b.at(s,-.1,h),b.at(s,o,h),un(['#8ea6a2','#a7a398','#a7a398']))}}}
   bande('beton',b,Z[5]-.36,Z[5],.08,-.5,BLANC);{const e=.06,P=(f,h)=>b.at(f?b.w+b.k1*e:-b.k0*e,e,h);quad('nerve',P(0,Z[5]),P(1,Z[5]),P(1,Z[5]+.85),P(0,Z[5]+.85),BLANC,uv(0,b.w,0,.85))}bande('beton',b,Z[5]+.83,Z[5]+.95,.1,-.3,BLANC)});
  for(const L of [HALLES.blancO,HALLES.blancE])for(const b of S(L)){const pris=occupe(b),n=max(1,Math.round(b.w/3.2));for(let j=0;j<n;j++){const a=b.w*j/n,z=b.w*(j+1)/n;if(!libre(pris,a,z)){pan('nerve',b,a,z,4.6,8.9,0,BLANC,uv(a,z,4.6,8.9));continue}pan('nerve',b,a,z,4.6,7.05,.06,BLANC,uv(a,z,4.6,7.05));vitre(b,a,z,7.05,8.89,-.05,2)}if(!pris.length)bande('beton',b,7,7.12,.1,-.1,BLANC)}
  nappe('dalle',plan([[195.54,60.58],[203.46,58.87],[206.57,73.23],[198.65,74.95]]),8.88,'#a8a296');nappe('dalle',plan(HALLES.blanc),21.66,'#a59e8c');
  const at=[[201,46.4],[206.6,45.2],[212.4,71],[193.4,75.2],[192.4,71],[205.6,68.1]];for(const b of S(at)){vitre(b,0,b.w,21.7,24.3,0,max(1,Math.round(b.w/2.4)));bande('beton',b,24.3,25,.7,-.3,BLANC)}nappe('dalle',plan(at),24.98,'#a59e8c')}
 // ---- Bâtiment 3. Bandes de béton rosé filantes, vitrages en retrait, socle vers les voies, rez vitré entre piliers de bois.
 {const Z=HALLES.niveauxRail,ruban=(b,y0,y1,e,c=ROSE)=>{const P=(f,o,h)=>b.at(f?b.w+b.k1*o:-b.k0*o,o,h);quad('nerve',P(0,e,y0),P(1,e,y0),P(1,e,y1),P(0,e,y1),c,uv(0,b.w,y0,y1));quad('beton',P(0,e,y1),P(1,e,y1),P(1,e-.22,y1),P(0,e-.22,y1),c);quad('beton',P(0,e,y0),P(1,e,y0),P(1,-1.2,y0),P(0,-1.2,y0),'#8a7870')};
  const etages=(L,k0,k1,toit)=>S(L).forEach((b,i,B)=>{for(let k=k0;k<=k1;k++){const y=Z[k],sommet=k===k1;ruban(b,y-.36,sommet?y+toit:y+.92,.08);if(sommet)break;
    const o=-1.05,a=-b.k0*o,z=b.w+b.k1*o,n=max(1,Math.round((z-a)/1.9));vitre(b,a,z,y,Z[k+1]-.36,o,n);const m=max(1,Math.round(b.w/7));for(let j=1;j<m;j++){const s=b.w*j/m;quad('beton',b.at(s,o,y),b.at(s,-.15,y),b.at(s,-.15,Z[k+1]-.36),b.at(s,o,Z[k+1]-.36),NOIR)}}});
  etages(HALLES.rail,0,6,.75);etages(HALLES.railHaut,6,8,.45);
  nappe('dalle',plan(HALLES.rail),29.86,'#7c523c');nappe('dalle',plan(HALLES.railHaut),35.7,'#7c523c');nappe('dalle',plan(HALLES.rail),10.5,'#8f7d74');
  const so=S(HALLES.socle);so.forEach((b,i)=>{
   if(i===0){ruban(b,9.4,11.4,.05);vitre(b,0,b.w,11.4,13.2,-.12,Math.round(b.w/3));ruban(b,13.2,15.35,.05);return}
   if(i===1||i===4){pan('nerve',b,0,b.w,5.6,10.55,0,ROSE,uv(0,b.w,5.6,10.55));if(i===4)pan('nerve',b,0,b.w,10.5,15.35,.02,ROSE,uv(0,b.w,10.5,15.35));return}
   const pris=occupe(b),n=Math.round(b.w/3.4);pan('beton',b,0,b.w,5.4,10.52,-.12,'#33302e');
   for(let j=0;j<n;j++){const a=b.w*j/n,z=b.w*(j+1)/n;if(!libre(pris,a-.3,z)){pan('beton',b,a,z,9.4,10.52,0,'#46352a');continue}vitre(b,a+.3,z-.3,6,9.6,-.05,2);pan('beton',b,a+.3,z-.3,9.6,10.52,-.04,'#46352a');for(const s of [a,z])boite('beton',b,s-.3,s+.3,-.1,.32,5.4,10.52,'#4d382a',false)}});
  nappe('dalle',plan([[79.48,-15.09],[220.35,-8.13],[221.32,-7.51],[179.13,-2.18],[80.88,-6.98]]),14.62,'#8d887d')}
 poser('Quartier des Halles')
}
