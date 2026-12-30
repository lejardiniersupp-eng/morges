// Avenue Warnery : marquages observés en août 2024 et feux de la traversée.
// Charger après trottoirs.js et verges.js. streetMarkings peut appeler
// warneryMarkings(c,x,z,w,h) pour peindre les éléments 2D dans la tuile.
const warnerySites=[
 {x:-757.47,z:-611.43,a:.7837},
 {x:-625.14,z:-515.85,a:.4633}
];
const warneryNearby=(x,z,w,h,p,r=22)=>p.x>x-r&&p.x<x+w+r&&p.z>z-r&&p.z<z+h+r;
function warneryMarkings(c,x,z,w,h){
 const first=warnerySites[0];
 if(warneryNearby(x,z,w,h,first,20)){
  c.save();c.translate(first.x,first.z);c.rotate(first.a);
  // Relevé 2026. Largeur 7 m et environ 21 m de longueur sous les deux lignes d’arrêt.
  c.fillStyle='rgba(216,143,120,.86)';c.fillRect(-10.56,-3.47,21,6.94);
  c.fillStyle='#ede7d9';
  c.fillRect(4.04,-3.34,.48,3.23);c.fillRect(-4.54,.1,.48,3.23);
  for(let t=-10.25;t<10;t+=3.6)c.fillRect(t,-.05,2.25,.1);
  c.fillStyle='#bc7365';
  for(let t=-10.3;t<10;t+=2.65)c.fillRect(t,-2.01,1.3,.116);
  c.restore()
 }
 const second=warnerySites[1];
 if(warneryNearby(x,z,w,h,second,18)){
  c.save();c.translate(second.x,second.z);c.rotate(second.a);
  c.strokeStyle='#e9c53e';c.lineCap='butt';
  // Bord droit continu, bord gauche discontinu.
  c.lineWidth=.14;c.beginPath();c.moveTo(-6,3.15);c.lineTo(6,3.15);c.stroke();
  c.lineWidth=.12;
  for(let t=-6;t<6;t+=2.2){c.beginPath();c.moveTo(t,-3.15);c.lineTo(min(t+1.18,6),-3.15);c.stroke()}
  c.restore()
 }
}

const warneryLights=[];
{
 const p=warnerySites[0],metal=new T.MeshStandardMaterial({color:0x252a2c,roughness:.76,metalness:.12});
 const poleMat=new T.MeshStandardMaterial({color:0x737b7c,roughness:.58,metalness:.34});
 const colors=[0x9b171a,0xa98118,0x16703a],dark=[0x341011,0x322609,0x102b1d];
 const lenses=colors.map((color,i)=>new T.MeshStandardMaterial({color:dark[i],emissive:color,emissiveIntensity:.035,roughness:.3}));
 // Les deux faces éclairées regardent chacune les véhicules qui arrivent.
 for(const [name,dir] of [['gauche',-1],['droite',1]]){
  const side=dir*4.04,t=dir*(-3.08),u=cos(p.a)*dir,v=sin(p.a)*dir;
  const x=p.x+t*cos(p.a)-side*sin(p.a),z=p.z+t*sin(p.a)+side*cos(p.a);
  const y=walkSurface(x,z)??groundY(x,z),angle=Math.atan2(-u,-v);
  const body=new T.Mesh(new T.BoxGeometry(.37,.91,.25),metal);
  body.position.set(x,y+2.61,z);body.rotation.y=angle;body.castShadow=true;body.name='Feu piéton Warnery '+name;scene.add(body);registerStreetProp(body);
  const hood=new T.Mesh(new T.BoxGeometry(.43,.99,.055),metal);
  hood.position.set(x-u*.116,y+2.61,z-v*.116);hood.rotation.y=angle;scene.add(hood);registerStreetProp(hood);
  const lamps=[];
  for(let i=0;i<3;i++){
   const lamp=new T.Mesh(new T.SphereGeometry(.083,14,10),lenses[i].clone());
   lamp.rotation.y=angle;lamp.scale.z=.42;lamp.position.set(x-u*.153,y+2.92-i*.27,z-v*.153);
   scene.add(lamp);registerStreetProp(lamp);lamps.push(lamp)
  }
  const support=new T.Mesh(new T.CylinderGeometry(.045,.06,2.52,10),poleMat);
  support.position.set(x,y+1.26,z);support.castShadow=true;support.name='Poteau de feu Warnery '+name;
  scene.add(support);registerStreetProp(support);addVerge([x,y,z],[x,y,z],.05,3.1);
  warneryLights.push({lamps,phase:-1})
 }
}
// Cycle tricolore synchronisé : rouge 9 s, orange 2 s, vert 9 s, orange 2 s.
function warneryPhase(t){
 const q=t%22;
 return q<9?0:q<11?1:q<20?2:3
}
function stopAtWarnery(x,z,dx,dz,t,p=warnerySites[0]){
 const i=x-p.x,j=z-p.z;
 if(abs(i)>12||abs(j)>12||warneryPhase(t)===2)return false;
 const u=cos(p.a),v=sin(p.a),along=dx*u+dz*v,dir=Math.sign(along);
 const d=-(i*u+j*v)*dir;
 return abs(along)>.8*hypot(dx,dz)&&d>6.65&&d<7.64&&(j*u-i*v)*dir>=0&&abs(j*u-i*v)<3.75
}
function updateWarnery(elapsed){
 const phase=warneryPhase(elapsed);
 const colors=[0x9b171a,0xa98118,0x16703a],dark=[0x341011,0x322609,0x102b1d];
 for(const head of warneryLights){
  if(head.phase===phase)continue;head.phase=phase;
  head.lamps.forEach(({material},i)=>{
   const on=phase===i||(phase===1&&i===0)||(phase===3&&i===1);
   material.emissiveIntensity=on?2.15:.035;material.color.set(on?colors[i]:dark[i])
  })
 }
}
updateWarnery(0);


// Murets du pré, avec des ouvertures distinctes pour le sentier et pour le portail.
// Les raccords ont été relus dans SWISSIMAGE 2026. Hauteurs et teintes estimées.
{
 for(const [id,offset,intervals] of [[0,5.81,[[-24,-3.4],[-1.1,8.21],[12.83,23]]],[1,7.24,[[-19,-1.1],[1.96,17]]]]){
  const p=warnerySites[id],u=cos(p.a),v=sin(p.a);
  const at=(t,s,h=0)=>{
   const x=p.x+u*t-v*s,z=p.z+v*t+u*s;
   return [x,groundY(x,z)+h,z]
  };
  for(const [start,end] of intervals){
   const n=Math.ceil((end-start)/1.3);
   for(let j=0;j<n;j++){
    const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n;
    beam(at(a,offset,.365),at(b,offset,.365),.324,.82,['#736f65','#78746a','#747065','#757269'][j%4]);
    beam(at(a,offset,.792),at(b,offset,.792),.365,.072,'#a19c90');
    addVerge(at(a,offset),at(b,offset),.162,.83)
   }
  }
  if(!id){
   for(let t of [8.21,12.83])pole(at(t,offset),1.42,.34,'#79746b');
   for(let h of [.2,.72,1.22])beam(at(8.37,offset,h),at(12.67,offset,h),.06,.055,'#684735');
   for(let i=0;i<15;i++)pole(at(8.42+i*.298,offset,.17),1.08,.03,'#79503a');
   beam(at(8.37,offset,1.22),at(12.67,offset,.2),.04,.067,'#76543d');
   addVerge(at(8.19,offset),at(12.85,offset),.065,1.25)
  }else{
   // Le laser a relié les extrémités dans le passage (t=0,49 à 2,60
   // pour s=6,53 à 6,59). Ce doublon traversait la chicane modélisée
   // ci-dessous. Le retirer avant la création du maillage et des collisions.
   mesures.clotures=(mesures.clotures||[]).filter(([, , , r])=>{
    const match=(x,z)=>hypot(x+625.76,z+508.79)<.06;
    const end=(x,z)=>hypot(x+627.62,z+509.79)<.06;
    return !(r.length===4&&(match(r[0],r[1])&&end(r[2],r[3])||match(r[2],r[3])&&end(r[0],r[1])))
   });
   // Deux lisses en quinconce. Le passage libre alterne de côté.
   for(let [a,b,s] of [[-1.06,.19,6.28],[.66,1.93,9.25]]){
    for(let t of [a,b])pole(at(t,s),.97,.069,'#737b77');
    for(let h of [.43,.94])beam(at(a,s,h),at(b,s,h),.067,.065,'#f5f1e0');
    for(let t of [a+.14,b-.31])beam(at(t,s,.94),at(t+.18,s,.94),.074,.07,'#b64938');
    addVerge(at(a,s),at(b,s),.047,.97)
   }
  }
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}

// Croisement Monod–Warnery. Dimensions de la fiche Morges Avenir.
// Emprise SWISSIMAGE 2026. Tour en bois de 5 m, disposition des blocs interprétée.
(()=>{
 const x=-399.94,z=-439.32,geo={p:[],c:[]};
 let seed=2681;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function quad(a,b,c,d,tint){
  const rgb=new T.Color(tint).toArray().map(n=>n*.63);
  for(const p of [a,b,c,a,c,d]){geo.p.push(...p);geo.c.push(...rgb)}
 }
 const P=(r,a,h)=>{const u=x+r*cos(a),v=z+r*sin(a);return [u,groundY(u,v)+h,v]};
 function bande(r,R,h,H,n,colors){
  for(let j=0;j<n;j++){
   const a=j*tau/n,b=(j+1)*tau/n;
   quad(P(r,a,h),P(R,a,H),P(R,b,H),P(r,b,h),colors[Math.floor(rand()*colors.length)])
  }
 }
 const pierre=['#b1afa6','#b9b7b0','#c3c0b5','#c3c2ba','#b7b7af','#bcbab5'];
 bande(7.5,7.5,-.035,.058,144,['#8e8e89']);
 bande(7.5,7.36,.058,.064,144,['#cfcdc8','#dbd9ce']);
 for(let j=0;j<8;j++){
  const r=7.36-.3575*j;
  bande(r,r-.3575,.063,.063,144,pierre)
 }
 // Seule la couronne haute du massif est fermée. L'anneau de 3 m reste libre.
 bande(4.50,4.50,.01,.216,96,['#93918b','#74716d']);
 bande(4.50,4.29,.216,.207,96,pierre);
 for(let j=0;j<11;j++)bande(4.3*j/11,4.3*(j+1)/11,.174,.174,96,['#724e39','#6b533f','#734b3d','#784e39']);
 for(let j=0;j<48;j++)addVerge(P(4.42,j*tau/48,0),P(4.42,(j+1)*tau/48,0),.081,.222);
 // Couvre-sol roux et vert discontinu, avec des bouquets de hauteurs variées.
 for(let j=0;j<760;j++){
  const r=Math.sqrt(1.18+rand()*16.66),a=rand()*tau;
  const [u,y,v]=P(r,a,.163),h=.04+.143*rand(),w=.04+rand()*.15;
  const tint=['#8e5744','#a34b31','#6b723e','#a15e49','#83523e','#65713e'][Math.floor(rand()*6)];
  for(let k=0;k<3;k++){
   const b=a+2.095*k,dx=cos(b)*w,dz=sin(b)*w;
   quad([u,y,v],[u+dx*.7-dz*.5,y+h*.64,v+dz*.7+dx*.5],[u+dx,y+h,v+dz],[u+dx*.7+dz*.5,y+h*.64,v+dz*.7-dx*.5],tint)
  }
 }
 const island=displayBlock(buffer(geo),new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.93}));
 island.name='Warnery · couronne minérale et massif';
 const base=groundY(x,z)+.292;
 beam([x-.93,base-.13,z],[x+.93,base-.13,z],1.86,.26,'#928d7e');
 const bois=canvas(512,128),g=bois.getContext('2d');
 g.fillStyle='#b69873';g.fillRect(0,0,512,128);
 for(let i=0;i<1300;i++){
  const u=rand()*540-30,v=rand()*128;
  g.strokeStyle=rand()>.5?'#68482b31':'#fde0b134';g.lineWidth=.18+.9*rand();
  g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+74,v+rand()*4-2,u+90+rand()*150,v);g.stroke()
 }
 const map=new T.CanvasTexture(bois);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const oak=new T.MeshStandardMaterial({map,roughness:.87});
 const cuboid=new T.BoxGeometry(1.52,5/18-.008,.498),piecesBois=[];
 for(let j=0;j<18;j++){
  const angle=(j%2)*pi/2+.023*sin(1.74*j);
  for(let k=-1;k<=1;k++){
   if((j===3||j===11||j===15)&&k===0||j===8&&k===-1||j===13&&k===1)continue;
   const offset=.51*k,shift=(rand()-.5)*(j>1&&j<17?.155:.012);
   piecesBois.push([x+shift*cos(angle)+offset*sin(angle),base+(j+.5)*5/18,z-shift*sin(angle)+offset*cos(angle),angle])
  }
 }
 const tour=new T.InstancedMesh(cuboid,oak,piecesBois.length),block=new T.Object3D();
 piecesBois.forEach(([u,y,v,a],j)=>{
  block.position.set(u,y,v);block.rotation.y=a;block.updateMatrix();
  tour.setMatrixAt(j,block.matrix);tour.setColorAt(j,new T.Color().setScalar(.57+.37*rand()))
 });
 tour.name='Warnery · tour de bois';tour.castShadow=true;tour.receiveShadow=true;scene.add(tour);
 addVerge([x-.66,base,z],[x+.66,base,z],.74,5)
})();
