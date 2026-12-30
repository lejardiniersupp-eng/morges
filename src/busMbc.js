// Bus urbains de Morges : Citaro C2 articulé (18,13 m) et standard (12,14 m), livrée verte et crème d'après photos.
// Remplace bus.js. Ni marque ni sigle : seulement la ligne et la destination. Longueur vers -z local, avant à z négatif.
const busFleet=[];
{
 const VERT='#17764a',VERTF='#0f5636',CREME='#ece4cf',NOIR='#12171a';
 const matTex=(c,o={})=>{const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return new T.MeshStandardMaterial({map:m,roughness:.38,metalness:.12,side:T.DoubleSide,...o})};
 const uni=(name,color,roughness=.6,metalness=0)=>new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide});
 const toit=uni('Toit de bus',0xe9e6dc,.5),pneu=uni('Pneu',0x15181a,.9),jante=uni('Jante',0x9aa1a3,.35,.6),noir=uni('Noir de bus',0x15191b,.45),soufflet=uni('Soufflet',0x55595a,.85),dessous=uni('Dessous',0x1b1e1f,.95);
 // Flanc : px par mètre 100, origine à l'avant et en haut. portes : liste des centres, essieux : centres des roues.
 const flanc=(L,portes,essieux,cremeA,cremeB,arriere,avant)=>{
  const k=100,s=canvas(Math.round(L*k),270),c=s.getContext('2d');c.scale(k,k);const r=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  r(VERT,0,0,L,2.7);r(CREME,0,0,L,.2);
  if(cremeB>cremeA){c.fillStyle=CREME;c.beginPath();c.moveTo(cremeA+.55,1.62);c.lineTo(cremeB+.55,1.62);c.lineTo(cremeB-.35,2.62);c.lineTo(cremeA-.35,2.62);c.fill()}
  const v=c.createLinearGradient(0,.2,0,1.62);v.addColorStop(0,'#2a353b');v.addColorStop(.45,'#1a2226');v.addColorStop(1,'#0e1315');c.fillStyle=v;c.fillRect(avant?.12:0,.2,L-(arriere?.5:0),1.42);
  for(let x=avant?1.3:.2;x<L-.8;x+=1.45){r('rgba(150,180,195,.13)',x+.08,.36,1.27,1.16);r('rgba(205,225,235,.10)',x+.16,.36,.3,1.16);r(NOIR,x-.02,.2,.05,1.42);r('rgba(190,170,120,.28)',x+.35,1.18,.26,.36);r('rgba(190,170,120,.28)',x+.9,1.18,.26,.36)}
  r('rgba(255,255,255,.10)',0,.44,L,.012);r(VERTF,0,2.36,L,.02);for(let x=.9;x<L;x+=1.1)r('rgba(0,0,0,.18)',x,1.66,.01,.96);r('#23282a',0,2.62,L,.08);
  for(const p of portes){r('#0c1012',p-.68,.28,1.36,2.36);for(const q of [-.64,.03]){r('#2b373d',p+q,.36,.6,2.2);r('rgba(170,200,212,.22)',p+q+.05,.42,.5,2.06);r('rgba(225,240,245,.13)',p+q+.1,.42,.14,2.06)}r('#e0c23a',p-.06,1.3,.03,.8);r('#e0c23a',p+.05,1.3,.03,.8);r('#f0e9d2',p-.6,2.58,1.2,.05);r('#3f8fd0',p+.35,1.9,.16,.16)}
  for(const e of essieux){c.fillStyle='#0d1011';c.beginPath();c.arc(e,2.7,.6,pi,tau);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.03;c.beginPath();c.arc(e,2.7,.63,pi,tau);c.stroke()}
  for(let x=1.2;x<L;x+=2.6)r('#e58f1f',x,2.4,.1,.045);
  return s
 };
 const face=(avant,ligne,dest)=>{const s=canvas(510,540),c=s.getContext('2d');c.scale(200,200);const r=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  r(VERT,0,0,2.55,2.7);r(NOIR,0,0,2.55,avant?1.7:1.35);
  if(avant){
   r('#07090a',.22,.07,2.11,.36);c.fillStyle='#ffab2e';c.textBaseline='middle';c.shadowColor='#ff9a1c';c.shadowBlur=.04*200;c.font='bold .3px monospace';c.fillText(ligne,.3,.26,.5);c.font='bold .155px monospace';dest.forEach((d,i)=>c.fillText(d,.86,.17+i*.17,1.4));c.shadowBlur=0;
   const g=c.createLinearGradient(0,.45,0,1.65);g.addColorStop(0,'#51666f');g.addColorStop(.5,'#2c3a41');g.addColorStop(1,'#151b1e');c.fillStyle=g;c.fillRect(.08,.47,2.39,1.18);c.fillStyle='rgba(225,238,244,.10)';c.beginPath();c.moveTo(.5,.47);c.lineTo(1.1,.47);c.lineTo(.6,1.65);c.lineTo(.1,1.65);c.fill();
   r('#1d2427',.35,1.3,.55,.35);c.strokeStyle='#0a0d0e';c.lineWidth=.03;for(const [a,b] of [[.5,1.2],[1.75,2.35]]){c.beginPath();c.moveTo(a,1.68);c.lineTo(b,1.28);c.stroke()}
   r(CREME,.0,1.7,2.55,.03);r(VERTF,.1,2.25,2.35,.02);r('#101416',.55,2.3,1.45,.12);
   for(const m of [0,1]){c.save();if(m){c.translate(2.55,0);c.scale(-1,1)}c.fillStyle='#dfe8ec';c.beginPath();c.moveTo(.06,1.86);c.lineTo(.5,2.03);c.lineTo(.46,2.17);c.lineTo(.06,2.12);c.fill();c.fillStyle='#8fa2ab';for(const [x,y,q] of [[.17,2,.075],[.35,2.08,.055]]){c.beginPath();c.arc(x,y,q,0,7);c.fill()}r('#ffc14a',.06,1.86,.05,.24);r('#dfe8ec',.12,2.36,.2,.07);c.restore()}
   r('#f1f0ea',1,2.47,.55,.13);r('#bbb',1.02,2.49,.51,.09);r('#f1f0ea',1.02,2.49,.51,.09)
  }else{r('#1f292e',.28,.45,2,.78);r('rgba(200,220,230,.12)',.4,.5,.5,.68);r('#07090a',.9,.1,.75,.26);c.fillStyle='#ffab2e';c.font='bold .24px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(ligne,1.275,.24);r(VERTF,.35,1.5,1.85,.02);r(VERTF,.35,2.1,1.85,.02);for(let i=0;i<7;i++)r('rgba(0,0,0,.3)',.5,1.6+i*.06,1.1,.02);for(const x of [.08,2.27]){r('#c4231c',x,1.45,.2,.3);r('#e58f1f',x,1.75,.2,.14);r('#d8d8d2',x,1.89,.2,.1);r('#a51a15',x,2.4,.2,.1)}r('#f1f0ea',1.02,2.2,.51,.12)}
  return s};
 // Caisse : plan arrondi aux coins, flancs légèrement galbés en haut, toit bombé.
 function caisse(g,L,opts){ // avant en z=-L/2 (z local), y : bas .3 à haut 3
  const w=1.275,y0=.32,y1=3.02,zA=-L/2,zB=L/2,quad=(mat,p,uv)=>{const b=lots.get(mat)||lots.set(mat,{p:[],uv:[]}).get(mat);for(const i of [0,1,2,0,2,3]){b.p.push(...p[i]);b.uv.push(...uv[i])}},lots=new Map();
  const mettre=(o,mat,x,y,z,rz=0,ry=0)=>{o=o.toNonIndexed();o.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry,rz)).setPosition(x,y,z));const b=lots.get(mat)||lots.set(mat,{p:[],uv:[]}).get(mat);b.p.push(...o.attributes.position.array);b.uv.push(...o.attributes.uv.array)};
  const coin=.34,plan=s=>[[s*w,zA+(opts.av?coin:0)],[s*w,zB-(opts.ar?.16:0)]];
  for(const s of [-1,1]){
   const [[x,a],[,b]]=plan(s),u0=(a-zA)/L,u1=(b-zA)/L,mat=s<0?opts.gauche:opts.droite,X=x-s*.09;
   quad(mat,[[x,y0,a],[x,y0,b],[x,2.55,b],[x,2.55,a]],[[u0,0],[u1,0],[u1,(2.55-y0)/2.7],[u0,(2.55-y0)/2.7]]);quad(mat,[[x,2.55,a],[x,2.55,b],[X,y1,b],[X,y1,a]],[[u0,(2.55-y0)/2.7],[u1,(2.55-y0)/2.7],[u1,1],[u0,1]]);
   quad(toit,[[X,y1,a],[X,y1,b],[X-s*.22,y1+.1,b],[X-s*.22,y1+.1,a]],[[0,0],[1,0],[1,1],[0,1]])
  }
  quad(toit,[[-.965,y1+.1,zA+(opts.av?.4:0)],[.965,y1+.1,zA+(opts.av?.4:0)],[.965,y1+.1,zB],[-.965,y1+.1,zB]],[[0,0],[1,0],[1,1],[0,1]]);quad(dessous,[[-w,y0,zA+.2],[w,y0,zA+.2],[w,y0,zB-.1],[-w,y0,zB-.1]],[[0,0],[1,0],[1,1],[0,1]]);
  if(opts.av){ // nez galbé : sept facettes, pare-brise incliné
   const P=i=>{const a=(i/7-.5)*2,x=a*w,z=zA+coin*Math.pow(abs(a),3.2);return [x,z]};
   for(let i=0;i<7;i++){const [x0,a]=P(i),[x1,b]=P(i+1),u=i/7,v=(i+1)/7,h=1.05;quad(opts.av,[[x0,y0,a],[x1,y0,b],[x1,y0+h,b],[x0,y0+h,a]],[[1-u,0],[1-v,0],[1-v,h/2.7],[1-u,h/2.7]]);quad(opts.av,[[x0,y0+h,a],[x1,y0+h,b],[x1*.93,y1,b+.2],[x0*.93,y1,a+.2]],[[1-u,h/2.7],[1-v,h/2.7],[1-v,1],[1-u,1]]);quad(toit,[[x0*.93,y1,a+.2],[x1*.93,y1,b+.2],[x1*.76,y1+.1,b+.42],[x0*.76,y1+.1,a+.42]],[[0,0],[1,0],[1,1],[0,1]])}
   for(const s of [-1,1]){mettre(new T.BoxGeometry(.13,.42,.2),noir,s*1.5,2.35,zA-.2);mettre(new T.BoxGeometry(.38,.05,.05),noir,s*1.36,2.66,zA-.02,0,s*.5)}
  }
  if(opts.ar)for(let i=0;i<3;i++){const X=[-w,-w+.18,w-.18,w],Z=[zB-.16,zB,zB,zB-.16],u=q=>(w+q)/(2*w);quad(opts.ar,[[X[i],y0,Z[i]],[X[i+1],y0,Z[i+1]],[X[i+1]*.95,y1,Z[i+1]-.05],[X[i]*.95,y1,Z[i]-.05]],[[u(X[i]),0],[u(X[i+1]),0],[u(X[i+1]),1],[u(X[i]),1]])}
  for(const [z,l] of opts.blocs||[])mettre(new T.BoxGeometry(1.75,.26,l),toit,0,y1+.2,z);
  for(const e of opts.roues)for(const s of [-1,1]){mettre(new T.CylinderGeometry(.478,.478,.28,24),pneu,s*1.12,.478,e,pi/2);mettre(new T.CylinderGeometry(.29,.25,.06,20),jante,s*1.265,.478,e,-s*pi/2);mettre(new T.CylinderGeometry(.09,.09,.1,12),noir,s*1.28,.478,e,pi/2)}
  for(const [m,b] of lots){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(b.p,3));q.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));q.computeVertexNormals();g.add(new T.Mesh(q,m))}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 }
 // Pose : l'avant en (t,d), direction (ut,ud) de marche, dans le repère de la gare.
 const poser=(L,t,d,ut,ud,opts,nom)=>{
  const n=hypot(ut,ud),a=ut/n,b=ud/n,c=[t-a*L/2,d-b*L/2],[x,,z]=stationPoint(c[0],c[1],0),q=stationPoint(c[0]+a,c[1]+b,0),dx=q[0]-x,dz=q[2]-z,cap=Math.atan2(-dx,-dz);
  const G=k=>groundY(x+dx*k,z+dz*k),g=new T.Group();g.name=nom;g.rotation.order='YXZ';g.rotation.set(Math.atan2(G(L/2-1.5)-G(-L/2+1.5),L-3),cap,0);g.position.set(x,(G(L/2-1.5)+G(-L/2+1.5))/2+.01,z);scene.add(g);caisse(g,L,opts);shadow(g,2.75,L+.3);
  const w=1.42,l=L/2+.2,pied=[];for(const [i,j] of [[-w,-l],[w,-l],[w,l],[-w,l]])pied.push(x-dx*j-dz*i,z-dz*j+dx*i);
  barrier(pied,3.3);busFleet.push({root:g,x,z,heading:cap,length:L+.4,width:2.84,footprint:pied,dx,dz});
  return [t-a*L,d-b*L,a,b,x,z]
 };
 // Standard entre les quais E et D, ligne 702 ; articulé entre C et B, ligne 701, légèrement plié comme sur la photo aérienne.
 {
  const L=12.14,z=e=>e-L/2;
  poser(L,15.9,25.9,7.85,-9,{gauche:matTex(flanc(L,[],[2.8,8.7],4.1,6.9,1,1)),droite:matTex(flanc(L,[1.42,5.75,10.6],[2.8,8.7],6.7,7.8,1,1)),av:matTex(face(1,'702',['MORGES','BLUARD'])),ar:matTex(face(0,'702')),roues:[z(2.8),z(8.7)],blocs:[[z(4.2),2.4],[z(9.6),1.9]]},'Bus urbain · quai D')
 }
 {
  const A=10.1,B=6.9,za=e=>e-A/2,zb=e=>e-B/2;
  const [t,d,a,b]=poser(A,33.6,25.5,11.4,-13.5,{gauche:matTex(flanc(A,[],[2.8,8.7],4.1,7.3,0,1)),droite:matTex(flanc(A,[1.42,5.75],[2.8,8.7],6.7,7.9,0,1)),av:matTex(face(1,'701',['TOLOCHENAZ','LA PLANTAZ'])),roues:[za(2.8),za(8.7)],blocs:[[za(4.2),2.4],[za(8),1.6]]},'Bus articulé · quai C');
  const j=1.13,q=.1,a2=a*Math.cos(q)-b*Math.sin(q),b2=a*Math.sin(q)+b*Math.cos(q),am=(a+a2)/2,bm=(b+b2)/2,t2=t-am*j,d2=d-bm*j;
  poser(B,t2,d2,a2,b2,{gauche:matTex(flanc(B,[],[3.5],0,0,1,0)),droite:matTex(flanc(B,[1.5],[3.5],0,0,1,0)),ar:matTex(face(0,'701')),roues:[zb(3.5)],blocs:[[zb(2.6),2.2]]},'Bus articulé, remorque · quai C');
  // Soufflet gris à plis.
  const p=[],n=9;for(let i=0;i<n;i++){const S=k=>{const f=k/n,ct=t+(t2-t)*f,cd=d+(d2-d)*f,ca=a+(a2-a)*f,cb=b+(b2-b)*f,g=k%2?.94:1;return [[-1.2*g,.45],[-1.2*g,2.95],[1.2*g,2.95],[1.2*g,.45]].map(([w,y])=>{const [x,,z]=stationPoint(ct-cb*w,cd+ca*w,0);return [x,groundY(x,z)+y,z]})},U=S(i),V=S(i+1);for(let k=0;k<4;k++){const m=(k+1)%4;p.push(...U[k],...U[m],...V[m],...U[k],...V[m],...V[k])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();const m=new T.Mesh(g,soufflet);m.castShadow=true;scene.add(m);
  const [x,,z]=stationPoint((t+t2)/2,(d+d2)/2,0),f=[];for(const [i,k] of [[-1.3,-.8],[1.3,-.8],[1.3,.8],[-1.3,.8]]){const [u,,v]=stationPoint((t+t2)/2-b*i-a*k,(d+d2)/2+a*i-b*k,0);f.push(u,v)}barrier(f,3.2)
 }
}
// Couper les liaisons de circulation occupées par un bus et ne garder que ce qui reste relié au port.
for(let i=0;i<links.length;i++){
 let x=nodes[i*2],z=nodes[i*2+1];if(hypot(x+166,z+456)>55)continue;
 links[i]=links[i].filter(([j,d])=>{
  for(let s=0;s<=d+.5;s+=.5){
   let t=min(1,s/d),u=x+(nodes[j*2]-x)*t,v=z+(nodes[j*2+1]-z)*t;
   if(busFleet.some(b=>abs((u-b.x)*b.dz-(v-b.z)*b.dx)<2.39&&abs((u-b.x)*b.dx+(v-b.z)*b.dz)<b.length/2+1))return false
  }
  return true
 })
}
{
 const visited=new Set([nearest(35,42)]);
 for(let i of visited)for(let [j] of links[i])visited.add(j);
 for(let i=0;i<links.length;i++)if(!visited.has(i))links[i]=[];
 // Dépose publique pour les arrêts coupés par une voie privée ou une clôture.
 for(let stop of stops){
  let i=nearest(stop[1],stop[2]),x=nodes[2*i],z=nodes[2*i+1];
  if(hypot(stop[1]-x,stop[2]-z)>5){stop[1]=x;stop[2]=z}
 }
}
