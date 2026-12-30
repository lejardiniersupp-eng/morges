// Stations-service, préaux et cours d'école : positions lues sur la photo 2026 (usine/auvents.py),
// allure d'après les photos publiques des lieux. Enseignes : le nom en lettres simples, jamais de logo ni de photo reprise.
const lieuxAuvents=mesures.maisons?.auvents||[];
{
 const styles={
  orange:{bandes:[['#f6f5f0',.36],['#f0912f',.2],['#f6f5f0',.1],['#e2631c',.34]],pilier:'#e9ebe8',pompe:['#e8ebe9','#e8772a'],mot:'SUPERMARCHÉ',fond:'#e2631c'},
  jaune:{bandes:[['#b7bdc1',.74],['#f2c21b',.26]],pilier:'#d5d9d9',base:'#f2c21b',pompe:['#d9dddc','#f2c21b'],mot:'STATION',fond:'#f2c21b',encre:'#23272a'},
  rouge:{bandes:[['#f7f6f2',.3],['#d8322a',.17],['#f7f6f2',.1],['#d8322a',.17],['#f7f6f2',.26]],pilier:'#33373a',pompe:['#f0f0ec','#d8322a'],mot:'CARBURANTS',fond:'#d8322a'},
  rougejaune:{bandes:[['#f7c723',.52],['#d32d27',.2],['#f4f3ee',.28]],pilier:'#8e9596',pompe:['#f7c723','#d32d27'],mot:'ESSENCE',fond:'#d32d27'},
  bleu:{bandes:[['#2b61b5',.78],['#d8322a',.08],['#f4f4f0',.14]],pilier:'#e4e7e6',pompe:['#e8ebea','#2b61b5'],mot:'CARBURANTS',fond:'#2b61b5'},
  vert:{bandes:[['#f6f6f3',.55],['#2f9a4c',.15],['#2f7fc0',.15],['#d8322a',.15]],pilier:'#dfe3e1',pompe:['#5a5f61','#2f9a4c'],mot:'STATION 24 H',fond:'#4b5357'},
  brun:{bandes:[['#6d5747',1]],pilier:'#8b9091',pompe:['#e3e5e2','#e07b2a'],mot:'',fond:'#6d5747'}
 };
 const NOMS={avia:'AVIA',migrol:'MIGROL',shell:'SHELL',tamoil:'TAMOIL',socar:'SOCAR',eni:'ENI',agrola:'AGROLA',bp:'BP',esso:'ESSO',coopgo:'COOP PRONTO',coopch:'COOP',pronto:'COOP PRONTO',friderici:'FRIDERICI'};
 const dedans=(p,x,z)=>{let d=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])d=!d;return d};
 const pave=(x,y,z,a,l,w,h,col)=>beam([x-cos(a)*l/2,y+h/2,z-sin(a)*l/2],[x+cos(a)*l/2,y+h/2,z+sin(a)*l/2],w,h,col);
 const bloc=(x,z,r)=>terraceObstacles.push([x,z,r]);
 const facadeMur=(type,x1,z1,x2,z2,y0,y1)=>{ // pan de façade réelle, en mètres
  const R=REELLES[type],l=hypot(x2-x1,z2-z1),g=new T.BufferGeometry(),q=[[0,y0],[1,y0],[1,y1],[0,y0],[1,y1],[0,y1]];
  g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(([s,y])=>[x1+(x2-x1)*s,y,z1+(z2-z1)*s]),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(q.flatMap(([s,y])=>[s*l/R.w,1-(y1-y)/R.h]),2));g.setAttribute('color',new T.Float32BufferAttribute(new Array(18).fill(1),3));g.computeVertexNormals();
  displayBlock(g,material('reel|'+type))
 };
 for(const [nom,p,haut,style,murs,totem,files] of lieuxAuvents){
  const lieu=lieuxAuvents.find(l=>l[1]===p),y=lieu.y,n=p.length/2,[cx,cz]=lieu.centre;
  let best=0,a=0;for(let i=0;i<n;i++){const j=(i+1)%n,dx=p[j*2]-p[i*2],dz=p[j*2+1]-p[i*2+1],l=hypot(dx,dz);if(l>best){best=l;a=Math.atan2(dz,dx)}}
  const u=[cos(a),sin(a)],v=[-sin(a),cos(a)];let s0=1e9,s1=-1e9,t0=1e9,t1=-1e9;
  for(let i=0;i<n;i++){const X=p[i*2]-cx,Z=p[i*2+1]-cz,s=X*u[0]+Z*u[1],t=X*v[0]+Z*v[1];s0=min(s0,s);s1=max(s1,s);t0=min(t0,t);t1=max(t1,t)}
  const at=(s,t)=>[cx+u[0]*s+v[0]*t,cz+u[1]*s+v[1]*t];
  for(const [x1,z1,x2,z2,type] of murs)facadeMur(type,x1,z1,x2,z2,min(groundY(x1,z1),groundY(x2,z2))-.2,y+.06);
  if(style==='triangles'){ // toit de bois en pyramides, poteaux fins
   const pas=2.9,ocre=['#e3b05c','#cf9743','#dba750','#c18a3b'];
   for(let s=s0;s<s1-.4;s+=pas)for(let t=t0;t<t1-.4;t+=pas){
    const [mx,mz]=at(s+pas/2,t+pas/2);if(!dedans(p,mx,mz))continue;
    const c=[[s,t],[s+pas,t],[s+pas,t+pas],[s,t+pas]].map(q=>{const [x,z]=at(...q);return [x,y+.1,z]}),h=[mx,y+.85,mz];
    for(let i=0;i<4;i++){face(c[i],c[(i+1)%4],h,h,ocre[i]);beam(c[i],c[(i+1)%4],.1,.24,'#8a5a31')}
    for(let i=0;i<4;i++){const [x,,z]=c[i];if(((s-s0)/pas+(t-t0)/pas+i)%2<1&&!murs.some(m=>{const l=hypot(m[2]-m[0],m[3]-m[1]),f=clamp(((x-m[0])*(m[2]-m[0])+(z-m[1])*(m[3]-m[1]))/l/l,0,1);return hypot(x-m[0]-(m[2]-m[0])*f,z-m[1]-(m[3]-m[1])*f)<1})){pole([x,groundY(x,z)-.1,z],y-groundY(x,z)+.2,.15,'#9b6a3c');bloc(x,z,.09)}}
   }
   continue
  }
  const S=styles[style];
  // Bandeau du toit, plafond clair et ses luminaires.
  for(let i=0;i<n;i++){
   const j=(i+1)%n,A=[p[i*2],p[i*2+1]],B=[p[j*2],p[j*2+1]];
   if(murs.some(m=>hypot(m[0]-A[0],m[1]-A[1])+hypot(m[2]-B[0],m[3]-B[1])<3||hypot(m[0]-B[0],m[1]-B[1])+hypot(m[2]-A[0],m[3]-A[1])<3))continue;
   let h=y+1.02;for(const [col,k] of S.bandes){h-=k*1.06;beam([A[0],h+k*.53,A[1]],[B[0],h+k*.53,B[1]],.34,k*1.06,col)}
  }
  {const tri=[],T2=T.ShapeUtils.triangulateShape(Array.from({length:n},(_,i)=>new T.Vector2(p[i*2],p[i*2+1])),[]);for(const h of [.02,1.02])for(const t of T2)for(const i of t)tri.push(p[i*2],y+h,p[i*2+1]);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tri,3));g.computeVertexNormals();displayBlock(g,new T.MeshLambertMaterial({color:0xe4e7e6,side:T.DoubleSide,emissive:0x3a3c3b}))}
  // Files de piliers, îlots et distributeurs.
  const rangs=files===2?[t0+(t1-t0)*.3,t0+(t1-t0)*.72]:[(t0+t1)/2],nb=max(2,Math.round((s1-s0-3)/6.6));
  for(const t of rangs)for(let i=0;i<nb;i++){
   const s=s0+(s1-s0)*(i+.5)/nb,[x,z]=at(s,t);if(!dedans(p,x,z))continue;const g=groundY(x,z);
   pave(x,g-.1,z,a,4.2,1.15,.26,'#c9c9c3');pave(x,g+.15,z,a,.42,.42,y-g-.1,S.pilier);if(S.base)pave(x,g+.15,z,a,.5,.5,1.25,S.base);bloc(x,z,.45);
   for(const q of [-1.25,1.25]){
    const [X,Z]=at(s+q,t);if(q>0&&i%2)continue;
    pave(X,g+.16,Z,a,.95,.5,1.1,S.pompe[0]);pave(X,g+1.26,Z,a,1,.54,.62,S.pompe[1]);pave(X,g+.16,Z,a,1.02,.44,.12,'#3a3f41');bloc(X,Z,.5);
    for(const c of [-1,1]){
     const d=[X+v[0]*c*.265,Z+v[1]*c*.265];pave(d[0],g+1.42,d[1],a,.62,.02,.3,'#1f2d33');pave(d[0],g+1.5,d[1],a,.4,.03,.12,'#bfe0c8');
     for(let k=0;k<3;k++){const e=[d[0]+u[0]*(k-1)*.24,d[1]+u[1]*(k-1)*.24];pave(e[0],g+.72,e[1],a,.11,.09,.4,['#2f9a4c','#262a2c','#2f6fb2'][k]);beam([e[0],g+.74,e[1]],[e[0]+v[0]*c*.16,g+.34,e[1]+v[1]*c*.16],.03,.03,'#1c1f20')}
    }
   }
   pave(...[at(s+2.35,t)[0],g+.1,at(s+2.35,t)[1]],a,.12,.12,.95,'#d9b521');bloc(...at(s+2.35,t),.12)
  }
  if(totem){
   const [x,z,b]=totem,g=groundY(x,z),face2=b+pi/2,w=1.7,h=5.4;
   for(const q of [-.62,.62])pole([x+cos(b)*q,g-.2,z+sin(b)*q],1.1,.14,'#6d7375');
   pave(x,g+.75,z,b,w,.32,h-.75,'#eceeec');bloc(x,z,.7);
   const dessin=(c,L,H)=>{
    c.fillStyle='#eef0ee';c.fillRect(0,0,L,H);c.fillStyle=S.fond;c.fillRect(0,0,L,H*.3);c.fillStyle=S.encre||'#fff';c.textAlign='center';c.textBaseline='middle';c.font='bold '+L*.5+'px Arial';c.fillStyle=S.bandes[0][0];c.beginPath();c.arc(L/2,H*.1,L*.2,0,tau);c.fill();c.fillStyle=S.fond;c.beginPath();c.moveTo(L/2,H*.1-L*.14);c.quadraticCurveTo(L*.63,H*.11,L/2,H*.1+L*.13);c.quadraticCurveTo(L*.37,H*.11,L/2,H*.1-L*.14);c.fill();c.fillStyle=S.encre||'#fff';c.font='bold '+min(L*.17,1.45*L/max(5,S.mot.length))+'px Arial';c.fillText(S.mot,L/2,H*.235);
    ['Sans plomb 95','Sans plomb 98','Diesel'].forEach((t,i)=>{const Y=H*(.36+i*.15);c.fillStyle='#20272a';c.fillRect(L*.07,Y,L*.86,H*.115);c.fillStyle='#ffb52e';c.font='bold '+L*.2+'px monospace';c.fillText(['1.79','1.91','1.88'][i],L*.68,Y+H*.06);c.fillStyle='#fff';c.font=L*.082+'px Arial';c.fillText(t,L*.27,Y+H*.06)});
    c.fillStyle=S.bandes[0][0];c.fillRect(0,H*.86,L,H*.14);c.fillStyle='#39464b';c.font='bold '+L*.1+'px Arial';c.fillText('Boutique · Lavage',L/2,H*.93)
   };
   const sheet=canvas(300,820);dessin(sheet.getContext('2d'),300,820);const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
   for(const c of [-1,1]){const m=new T.Mesh(new T.PlaneGeometry(w-.06,h-.8),new T.MeshBasicMaterial({map:tex,toneMapped:false}));m.position.set(x-sin(b)*c*.17,g+.77+(h-.8)/2,z+cos(b)*c*.17);m.rotation.y=Math.atan2(-sin(b)*c,cos(b)*c);scene.add(m)}
  }
  if(S.mot&&nom!=='eni1'){ // lettrage générique sur le grand côté tourné vers la rue
   const c=!totem||(totem[0]-cx)*v[0]+(totem[1]-cz)*v[1]>0?1:-1,[x,z]=at((s0+s1)/2,c>0?t1:t0);
   const h=style==='orange'?1.15:.62,w=style==='orange'?8.5:4.2;sign(NOMS[nom.replace(/\d+$/,'')]||S.mot,x+v[0]*c*.2,style==='orange'?y+1.65:y+.55,z+v[1]*c*.2,Math.atan2(v[0]*c,v[1]*c),w,h,S.fond,S.encre||'#fff')
  }
 }
 // Collège de Chanel : quatre préaux ronds en bois sur poteaux fins, clôtures de pieux, troncs à grimper.
 const C=(a,b)=>[62+a/900*52,-1243+b/900*52];
 for(const [a,b,r,h] of [[640,372,3.02,4.7],[748,364,2.8,4.25],[663,432,2.42,3.7],[577,475,2.8,4.3]]){
  const [x,z]=C(a,b),g=groundY(x,z),geo=new T.CylinderGeometry(r,r,.24,40);
  const m=new T.Mesh(geo,[new T.MeshLambertMaterial({color:0xe9dfc9}),new T.MeshLambertMaterial({color:0x9fb0a8}),new T.MeshLambertMaterial({color:0xe2bf86,emissive:0x33240f})]);m.position.set(x,g+h,z);m.castShadow=m.receiveShadow=true;scene.add(m);
  for(let i=0;i<6;i++){const q=i*pi/3+.3,X=x+cos(q)*r*.72,Z=z+sin(q)*r*.72;pole([X,groundY(X,Z)-.1,Z],h+g-groundY(X,Z),.11,'#a89a80');bloc(X,Z,.08)}
 }
 for(const L of [[95,380,165,300,205,280,232,385,180,462,75,405,95,380],[290,190,330,160,372,165,385,245,370,285],[175,850,190,700,230,620,300,570,333,640,290,750,240,835,175,850],[440,500,510,500,530,590,620,730,600,740,465,720,470,640,440,560,440,500],[565,200,670,180,732,212,722,240,650,300,570,255,565,200],[745,490,765,410,800,380,880,400,895,450,840,485,745,490]])
  for(let i=2;i<L.length;i+=2){
   const [x1,z1]=C(L[i-2],L[i-1]),[x2,z2]=C(L[i],L[i+1]),l=hypot(x2-x1,z2-z1),n=Math.round(l/.16);
   for(let k=0;k<n;k++){const s=k/n,x=x1+(x2-x1)*s,z=z1+(z2-z1)*s,g=groundY(x,z),h=.8+((k*7+i*3)%5)*.05;pole([x,g-.05,z],h,.055,['#b09a7c','#9c8668','#c0ab8c'][(k+i)%3]);if(k%4===0)bloc(x,z,.2)}
  }
 for(const [a,b,l,r] of [[652,125,3.4,-.62],[768,150,3.6,.35],[772,162,3.6,1.45],[852,205,3,-.15],[862,210,3,1.1],[560,587,2.8,-.7]]){const [x,z]=C(a,b),g=groundY(x,z);beam([x-cos(r)*l/2,g+.16,z-sin(r)*l/2],[x+cos(r)*l/2,g+(b%2?.45:.2),z+sin(r)*l/2],.24,.24,'#b59b76');bloc(x,z,.3)}
 for(const [a,b,c,d] of [[625,610,765,515],[660,655,795,555]]){const [x1,z1]=C(a,b),[x2,z2]=C(c,d),g=groundY((x1+x2)/2,(z1+z2)/2);beam([x1,g+.24,z1],[x2,g+.24,z2],.62,.5,'#7d6549');for(let s=.05;s<1;s+=.1)bloc(x1+(x2-x1)*s,z1+(z2-z1)*s,.35)}
 // Collège Jacques-Dubochet : abri de lattes sur pieds en V, long banc, ballons de caoutchouc.
 {
  const x=-45.4,z=-569.2,a=.89,g=groundY(x,z),P=(s,t,h)=>[x+cos(a)*s-sin(a)*t,g+h,z+sin(a)*s+cos(a)*t];
  for(const s of [-2.5,2.5]){for(const d of [-1.1,1.1])beam(P(s,0,0),P(s+d,d*.35,2.75),.16,.16,'#2b2d2e');bloc(P(s,0,0)[0],P(s,0,0)[2],.25)}
  for(const t of [-1.25,1.25])beam(P(-4.1,t,2.78),P(4.1,t,2.95),.12,.2,'#33302c');for(let s=-4.1;s<=4.1;s+=.3)beam(P(s,-1.6,2.92+s*.02),P(s,1.6,2.92+s*.02),.13,.07,'#b0885a');
  beam(P(-3.9,1.5,.44),P(3.9,1.5,.44),.5,.1,'#b98a57');beam(P(-3.9,1.5,.2),P(3.9,1.5,.2),.36,.4,'#8d9190');for(let s=-3.8;s<4;s+=.7)bloc(P(s,1.5,0)[0],P(s,1.5,0)[2],.28);
  for(const [s,t,r,col] of [[1.2,-3.6,.42,'#e2572b'],[.2,-3.9,.36,'#2e8b49'],[.1,-3.1,.3,'#3f9f52'],[-1,-3.6,.34,'#264a45']]){const q=P(s,t,0),m=new T.Mesh(new T.SphereGeometry(r,18,12),new T.MeshLambertMaterial({color:col}));m.position.set(q[0],groundY(q[0],q[2])+r*.55,q[2]);m.castShadow=true;scene.add(m);bloc(q[0],q[2],r)}
 }
 // Entrées des deux supermarchés de centre commercial : place d'après les chemins piétons cartographiés,
 // portes vitrées coulissantes et couleur du cadre d'après les photos publiques des fiches.
 for(const [tx,tz,nx,nz,cadre,fronton,pose] of [[-898,-28,-.75,-.66,'#33373a','#3c4043'],[78.77,-355.63,-.47,.88,'#b08a4a','#e6dcc4',1.05],[103.5,-391,.94,.33,'#b08a4a','#e6dcc4']]){
  let d=pose??4;if(!pose){while(d>-6&&!shelterHouseAt(tx+nx*d,tz+nz*d))d-=.1;if(d<=-6)continue}
  const x=tx+nx*(d+.12),z=tz+nz*(d+.12),u=[nz,-nx],g=groundY(x+nx*.8,z+nz*.8),P=(s,h,r=0)=>[x+u[0]*s+nx*r,g+h,z+u[1]*s+nz*r];
  const barre=(s1,h1,s2,h2,w,h,col=cadre,r=.2)=>beam(P(s1,h1,r),P(s2,h2,r),w,h,col);
  face(P(-2.3,-.3,.06),P(2.3,-.3,.06),P(2.3,3.4,.06),P(-2.3,3.4,.06),'#8d8a80');
  for(let k=0;k<4;k++)face(P(-2.2+k*1.1,.05,.12),P(-1.1+k*1.1,.05,.12),P(-1.1+k*1.1,2.45,.12),P(-2.2+k*1.1,2.45,.12),k%3?'#b9c6c4':'#9fb0b0');
  for(const s of [-2.25,-1.1,-.04,.04,1.1,2.25])barre(s,-.2,s,2.55,.07,.07);
  for(const h of [.06,2.5])barre(-2.25,h,2.25,h,.09,.1);barre(-2.3,3,2.3,3,.16,.9,fronton,.16);barre(-2.3,3.48,2.3,3.48,.3,.09,cadre);barre(-.35,2.6,.35,2.6,.12,.1,'#1f2223',.28);
  beam(P(-2.2,.02,.75),P(2.2,.02,.75),1.1,.03,'#4a4c4b');sign('COOP',...P(0,3,.27),Math.atan2(nx,nz),3.7,.62,'#e2631c','#fff');
  if(fronton==='#3c4043'){ // totem sombre du centre, plaques de couleur sans nom d'enseigne
   const q=P(-4.6,0,1.4),y=groundY(q[0],q[2]);beam([q[0],y+2.6,q[2]],[q[0]+u[0]*1.3,y+2.6,q[2]+u[1]*1.3],.32,5.2,'#33373a');for(const s of [0,.65,1.3])bloc(q[0]+u[0]*s,q[2]+u[1]*s,.25);
   ['#e2631c','#f4f3ee','#7a4d9c','#3f7f58','#f2c21b','#f4f3ee','#2f6fb2','#d8322a'].forEach((c,k)=>{const s=.34+(k%2)*.62,h=1.7+Math.floor(k/2)*.62,o=[q[0]+u[0]*s+nx*.18,y+h,q[2]+u[1]*s+nz*.18];beam([o[0]-u[0]*.26,o[1],o[2]-u[1]*.26],[o[0]+u[0]*.26,o[1],o[2]+u[1]*.26],.03,.5,c)});
   sign('LA GOTTAZ',q[0]+u[0]*.65+nx*.19,y+4.6,q[2]+u[1]*.65+nz*.19,Math.atan2(nx,nz),1.15,.42,'#33373a','#fff')
  }
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
