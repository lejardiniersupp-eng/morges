// Arrêts de bus : quais, abris et lignes jaunes relevés un à un sur la photo aérienne 2026 (usine/arrets.py, usine/releve.py).
{
 const noms=[...new Set(mesures.arrets.map(a=>a[4]))],H=56,feuille=canvas(512,max(H,noms.length*H)),c=feuille.getContext('2d');
 noms.forEach((n,i)=>{c.fillStyle='#f3f4f0';c.fillRect(0,i*H,512,H);c.fillStyle='#17365f';c.fillRect(0,i*H,12,H);c.font='bold 36px Arial';c.textBaseline='middle';c.fillText(n,26,i*H+H*.54,476)});
 const tex=new T.CanvasTexture(feuille);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const plaque={p:[],uv:[]},horaires={p:[],uv:[]},verre=[],vitreToit=[],ligne=[];
 const quad=(g,q,u=[0,0,1,1])=>{const uv=[[u[0],u[1]],[u[2],u[1]],[u[2],u[3]],[u[0],u[3]]];for(const i of [0,1,2,0,2,3]){g.p.push(...q[i]);g.uv.push(...uv[i])}};
 const obst=(x,z,r)=>terraceObstacles.push([x,z,r]);
 for(const [x0,z0,a,vers,nom,banc,corbeille,abri,zig] of mesures.arrets){
  const u=[cos(a),sin(a)],n=[-sin(a)*vers,cos(a)*vers],i=noms.indexOf(nom),v0=1-(i+1)*H/feuille.height,v1=1-i*H/feuille.height; // n pointe vers la chaussée
  // Poteau d'arrêt au bord du quai : panneau, nom, cadre d'horaires.
  let x=x0+n[0]*.35+u[0]*2.6,z=z0+n[1]*.35+u[1]*2.6;const libre=(x,z)=>!shelterHouseAt(x,z)&&(nearestAxis(x,z,12,postAxes)?.dist??9)>(nearestAxis(x,z,12,postAxes)?.w??0)*.5+.2;
  for(const [s,t] of [[2.6,.35],[-2.6,.35],[2.6,-.4],[-2.6,-.4],[0,-1],[0,-1.8]]){const X=x0+n[0]*t+u[0]*s,Z=z0+n[1]*t+u[1]*s;if(libre(X,Z)&&!(abri&&hypot(X-abri[0],Z-abri[1])<abri[3]/2)){x=X;z=Z;break}}
  const g=groundY(x,z);pole([x,g,z],2.75,.07,'#59636a');obst(x,z,.08);
  for(const s of [-1,1]){
   const P=(k,h)=>[x+n[0]*k*s+u[0]*.045*s,g+h,z+n[1]*k*s+u[1]*.045*s];
   quad(plaque,[P(-.52,1.92),P(.52,1.92),P(.52,2.06),P(-.52,2.06)],[0,v0,1,v1]);
   quad(horaires,[P(-.24,1.05),P(.24,1.05),P(.24,1.75),P(-.24,1.75)],[.5,0,1,1]);quad(horaires,[P(-.26,2.1),P(.26,2.1),P(.26,2.62),P(-.26,2.62)],[0,0,.5,1])
  }
  if(corbeille){const X=x-n[0]*.5,Z=z-n[1]*.5;pole([X,groundY(X,Z),Z],.85,.34,'#4c565b');pole([X,groundY(X,Z)+.85,Z],.06,.38,'#2f3639');obst(X,Z,.2)}
  if(abri&&hypot(abri[0]+359.95,abri[1]+800.12)>5){
   const [ax,az,b,L,W,toit]=abri,gy=groundY(ax,az),d=[cos(b),sin(b)],m=[-sin(b),cos(b)],sens=m[0]*n[0]+m[1]*n[1]>0?1:-1; // m*sens : côté ouvert, vers la rue
   const P=(s,t,h)=>[ax+d[0]*s+m[0]*sens*t,gy+h,az+d[1]*s+m[1]*sens*t],l=L/2-.18,w=W/2-.2,dos=-W/2+.32,mat=toit==='bois'?'#8a6a45':'#4b565c';
   const nb=max(2,Math.round(L/1.7)+1);
   for(let k=0;k<nb;k++){const s=-l+2*l*k/(nb-1);pole(P(s,dos,0),2.35,.08,mat);obst(P(s,dos,0)[0],P(s,dos,0)[2],.1);beam(P(s,dos,2.38),P(s,w,2.5),.07,.09,mat)}
   for(const t of [-W/2+.05,W/2-.05])beam(P(-L/2,t,2.42+(t+W/2)*.05),P(L/2,t,2.42+(t+W/2)*.05),.07,.1,mat);
   for(const s of [-L/2+.04,L/2-.04])beam(P(s,-W/2,2.42),P(s,W/2,2.47),.07,.1,mat);
   if(toit==='verre'){vitreToit.push([P(-L/2,-W/2,2.47),P(L/2,-W/2,2.47),P(L/2,W/2,2.53),P(-L/2,W/2,2.53)])}
   else face(P(-L/2,-W/2,2.47),P(L/2,-W/2,2.47),P(L/2,W/2,2.53),P(-L/2,W/2,2.53),toit==='bois'?'#a07b50':toit==='vegetal'?'#7d8a52':'#8f989b');
   verre.push([P(-l,dos,.22),P(l,dos,.22),P(l,dos,2.12),P(-l,dos,2.12)]);for(const s of [-l,l])verre.push([P(s,dos,.22),P(s,w*.45,.22),P(s,w*.45,2.12),P(s,dos,2.12)]);
   for(let s=-l;s<=l;s+=.4){const q=P(s,dos,0);obst(q[0],q[2],.12)}
   for(let k=0;k<3;k++)beam(P(-l*.72,dos+.22+k*.13,.46),P(l*.72,dos+.22+k*.13,.46),.1,.05,'#9a6f45');for(const s of [-l*.6,l*.6])pole(P(s,dos+.35,0),.44,.07,mat);
   quad(horaires,[P(l*.35,dos+.03,.95),P(l*.75,dos+.03,.95),P(l*.75,dos+.03,1.75),P(l*.35,dos+.03,1.75)],[.5,0,1,1]);
   {const Q=[P(-l*.98,dos+.02,2.14),P(-l*.98+min(2.1,L*.6),dos+.02,2.14),P(-l*.98+min(2.1,L*.6),dos+.02,2.36),P(-l*.98,dos+.02,2.36)];quad(plaque,Q,[0,v0,1,v1])}
   shelterSpots.push([ax,az])
  }else if(banc&&!abri){
   const X=x0-n[0]*.7,Z=z0-n[1]*.7,gy=groundY(X,Z);if(!shelterHouseAt(X,Z)){for(let k=0;k<3;k++)beam([X-u[0]*.9-n[0]*k*.13,gy+.46,Z-u[1]*.9-n[1]*k*.13],[X+u[0]*.9-n[0]*k*.13,gy+.46,Z+u[1]*.9-n[1]*k*.13],.1,.05,'#9a6f45');for(const s of [-.7,.7]){pole([X+u[0]*s-n[0]*.13,gy,Z+u[1]*s-n[1]*.13],.44,.08,'#4b565c');obst(X+u[0]*s,Z+u[1]*s,.25)}}
  }
  // Ligne jaune en dents de scie, sommets relevés.
  for(let k=2;k<zig.length;k+=2){
   const [p,q,r,s]=[zig[k-2],zig[k-1],zig[k],zig[k+1]],l=hypot(r-p,s-q);if(l<.3||l>7)continue;const e=[-(s-q)/l*.075,(r-p)/l*.075],nn=Math.ceil(l/.9);
   for(let j=0;j<nn;j++){const A=[p+(r-p)*j/nn,q+(s-q)*j/nn],B=[p+(r-p)*(j+1)/nn,q+(s-q)*(j+1)/nn],Y=(X,Z)=>groundY(X,Z)+.045,Q=[[A[0]-e[0],0,A[1]-e[1]],[B[0]-e[0],0,B[1]-e[1]],[B[0]+e[0],0,B[1]+e[1]],[A[0]+e[0],0,A[1]+e[1]]];for(const o of Q)o[1]=Y(o[0],o[2]);for(const o of [0,1,2,0,2,3])ligne.push(...Q[o])}
  }
 }
 const mesh=(g,mat,nom)=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));if(g.uv)b.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));b.computeVertexNormals();const m=new T.Mesh(b,mat);m.name=nom;scene.add(m);return m};
 mesh(plaque,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissive:0x333333}),"Noms d'arrêts");
 const f=canvas(512,256),h=f.getContext('2d');h.fillStyle='#1c57a5';h.fillRect(0,0,256,256);h.fillStyle='#fff';h.beginPath();h.roundRect(48,62,160,116,18);h.fill();h.fillStyle='#1c57a5';h.fillRect(64,82,58,44);h.fillRect(134,82,58,44);h.fillStyle='#fff';for(const X of [86,170]){h.beginPath();h.arc(X,184,17,0,tau);h.fill()}
 h.fillStyle='#f6f6f2';h.fillRect(256,0,256,256);h.fillStyle='#1c57a5';h.fillRect(256,0,256,34);h.fillStyle='#3d474d';for(let i=0;i<13;i++)for(let j=0;j<5;j++)h.fillRect(270+j*48,50+i*15,(i*7+j*5)%4?30:16,5);
 const t2=new T.CanvasTexture(f);t2.colorSpace=T.SRGBColorSpace;t2.anisotropy=8;mesh(horaires,new T.MeshLambertMaterial({map:t2,side:T.DoubleSide,emissive:0x2a2a2a}),"Panneaux d'arrêt");
 const plat=L=>({p:L.flatMap(q=>[0,1,2,0,2,3].flatMap(i=>q[i]))});
 mesh(plat(verre),new T.MeshStandardMaterial({color:0xa9c8c6,transparent:true,opacity:.27,roughness:.2,side:T.DoubleSide,depthWrite:false}),"Vitrages d'abris");
 mesh(plat(vitreToit),new T.MeshStandardMaterial({color:0x86b4b8,transparent:true,opacity:.72,roughness:.3,side:T.DoubleSide,depthWrite:false}),"Toits d'abris").castShadow=true;
 mesh({p:ligne},new T.MeshLambertMaterial({color:0xe2b04a,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),"Lignes d'arrêt").receiveShadow=true;
 places.bus.push(...mesures.arrets.map((a,i)=>({x:a[0],z:a[1],id:'arret-'+i,nom:a[4]})));
 // Entrées des parkings souterrains : le panneau bleu P à toit, avec le nom du parking quand il est connu.
 for(const [x,z,nom] of mesures.souterrains||[]){
  const axe=nearestAxis(x,z,20,postAxes),b=axe?axe.a:0;let X=x,Z=z;for(const s of [1,-1,1.6,-1.6]){const q=(axe?axe.w*.5:2)+.7*abs(s),i=axe?axe.x:x,j=axe?axe.z:z;X=i-sin(b)*q*Math.sign(s);Z=j+cos(b)*q*Math.sign(s);if(!shelterHouseAt(X,Z)&&!terraceObstacles.some(o=>hypot(o[0]-X,o[1]-Z)<.6))break}
  if(shelterHouseAt(X,Z))continue;const g=groundY(X,Z);pole([X,g,Z],2.4,.07,'#59636a');obst(X,Z,.08);
  const f=canvas(256,nom?340:256),h=f.getContext('2d');h.fillStyle='#1b56a4';h.fillRect(0,0,256,f.height);h.strokeStyle='#fff';h.lineWidth=8;h.strokeRect(8,8,240,240);h.beginPath();h.moveTo(52,92);h.lineTo(128,42);h.lineTo(204,92);h.lineWidth=16;h.stroke();h.fillStyle='#fff';h.font='bold 150px Arial';h.textAlign='center';h.textBaseline='middle';h.fillText('P',128,170);if(nom){h.font='bold 40px Arial';h.fillText(nom,128,300,236)}
  const t=new T.CanvasTexture(f);t.colorSpace=T.SRGBColorSpace;const H2=.72*f.height/256;for(const s of [-1,1]){const m=new T.Mesh(new T.PlaneGeometry(.72,H2),new T.MeshLambertMaterial({map:t,emissive:0x2a2a2a}));m.position.set(X+cos(b)*.05*s,g+2.4+H2/2-.3,Z+sin(b)*.05*s);m.rotation.y=Math.atan2(cos(b)*s,sin(b)*s);scene.add(m)}
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
