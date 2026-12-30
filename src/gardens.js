// OSM garden beds and explicitly mapped point barriers. Beds stay walkable;
// no fence or wall collision is invented from a garden polygon boundary.
// Les deux points superposés du portillon 7886572585 sont remplacés par les
// deux lisses décalées et leurs propres collisions dans warnery.js.
gardens.barriers=gardens.barriers.filter(b=>![7886572585,78865725851].includes(b.id));
function gardenLandscape(){
 const beds=[], barriers=gardens.barriers||[], lines=gardens.lines||[];
 const branches=new Map();
 function leaves(x,y,z,r,h,a){
  const key=Math.floor(x/90)*10000+Math.floor(z/90);
  if(!branches.has(key))branches.set(key,{p:[],uv:[],c:[]});
  let g=branches.get(key);
  for(let j=0;j<3;j++){
   let dx=cos(a+j*pi/3)*r,dz=sin(a+j*pi/3)*r;
   for(let [s,t] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
    g.p.push(x+s*dx,y+h*(t-.16),z+s*dz);g.uv.push((s+1)*.5,t);g.c.push(.77,.84,.63)
   }
  }
 }
 const batches=new Map(),leafGeo=new T.IcosahedronGeometry(1,0);
 const leafIndex=leafGeo.index?.array||Array.from({length:leafGeo.attributes.position.count},(_,i)=>i);
 function batchAt(x,z){const key=Math.floor(x/120)+':'+Math.floor(z/120);if(!batches.has(key))batches.set(key,{p:[],c:[]});return batches.get(key)}
 function tri(g,a,b,c,color){const col=new T.Color(color).toArray();for(const q of [a,b,c]){g.p.push(...q);g.c.push(...col)}}
 function blob(x,y,z,sx,sy,sz,color){
  const g=batchAt(x,z),v=leafGeo.attributes.position.array,idx=leafIndex;
  for(let i=0;i<idx.length;i+=3){const at=j=>{const k=idx[j]*3;return [x+v[k]*sx,y+v[k+1]*sy,z+v[k+2]*sz]};tri(g,at(i),at(i+1),at(i+2),color)}
 }
 function box(a,b,w,h,color,rise=0){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.03)return;
  const nx=-dz/len*w/2,nz=dx/len*w/2,ya=groundY(a[0],a[1]),yb=groundY(b[0],b[1]);
  const q=[[a[0]+nx,ya+rise,a[1]+nz],[a[0]-nx,ya+rise,a[1]-nz],[a[0]-nx,ya+rise+h,a[1]-nz],[a[0]+nx,ya+rise+h,a[1]+nz],
           [b[0]+nx,yb+rise,b[1]+nz],[b[0]-nx,yb+rise,b[1]-nz],[b[0]-nx,yb+rise+h,b[1]-nz],[b[0]+nx,yb+rise+h,b[1]+nz]];
  const g=batchAt((a[0]+b[0])/2,(a[1]+b[1])/2),faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
  for(const f of faces){tri(g,q[f[0]],q[f[1]],q[f[2]],color);tri(g,q[f[0]],q[f[2]],q[f[3]],color)}
 }
 for(const bed of beds){
  const p=bed.p;if(!p||p.length<4)continue;
  const pts=p.length>2&&p[0][0]===p[p.length-1][0]&&p[0][1]===p[p.length-1][1]?p.slice(0,-1):p;
  const shape=new T.Shape();shape.moveTo(pts[0][0],-pts[0][1]);for(let i=1;i<pts.length;i++)shape.lineTo(pts[i][0],-pts[i][1]);shape.closePath();
  const geom=new T.ShapeGeometry(shape),pos=geom.attributes.position.array,ix=geom.index?geom.index.array:Array.from({length:pos.length/3},(_,i)=>i);
  for(let i=0;i<ix.length;i+=3){const point=j=>{const k=ix[j]*3,x=pos[k],z=-pos[k+1];return [x,groundY(x,z)+.025,z]};tri(batchAt(pos[ix[i]*3],-pos[ix[i]*3+1]),point(i),point(i+1),point(i+2),'#4d6543')}
  const x=pts.reduce((s,q)=>s+q[0],0)/pts.length,z=pts.reduce((s,q)=>s+q[1],0)/pts.length;
  // Small clipped clumps read as shrubs without occupying the public route.
  const n=bed.area>70?3:bed.area>24?2:1;
  for(let i=0;i<n;i++){
   const q=i===0?[x,z]:pts[Math.floor(i*(pts.length-1)/n)],s=.28+((bed.id+i*11)%15)/100;
   blob(q[0],groundY(q[0],q[1])+s*.45,q[1],s*.95,s*.62,s*.82,['#47613c','#587348','#6c8054'][(bed.id+i)%3]);
  }
 }
 // Irregular hedge crowns, varied in height and offset along the surveyed line.
 const profiles={fence:[.07,1.12,'#687174'],wall:[.24,.72,'#827a6d'],retaining_wall:[.28,.82,'#746e63'],guard_rail:[.11,.72,'#596264'],city_wall:[.35,1.55,'#76634f']};
 const seed=i=>((i*9301+49297)%233280)/233280;
 for(const line of lines)for(let j=1;j<line.p.length;j++){
  const a=line.p[j-1],b=line.p[j],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.1)continue;
  // L'appareillage de cette portion du soutènement est dans tourCart.js.
  // La polyligne d'origine reste l'unique limite physique de ce côté.
  if(line.id===1026353994&&j<=2)continue;
  if(line.kind==='hedge'){
   const n=Math.max(1,Math.ceil(len/.72)),nx=-dz/len,nz=dx/len;
   for(let i=0;i<=n;i++){
    const t=i/n,ox=(seed(line.id+i)-.5)*.16,oz=(seed(line.id+i+79)-.5)*.16,x=a[0]+dx*t+nx*ox,z=a[1]+dz*t+nz*oz;
    const s=.43+seed(line.id+i+17)*.13;
    let base=groundY(x,z)+(line.base||0),high=line.height?(line.height-(line.base||0))*.5:s*.94,rad=line.width?line.width*.5:s;
    blob(x,base+high*.81,z,rad,high,rad*.87,line.color||['#263f1f','#304923','#394c28'][(i+line.id)%3]);
    leaves(x,base,z,rad*1.52,high*2.68,line.id+i*4.55)
    for(let k of [-1,1])leaves(x+k*nx*.29,base,z+k*nz*.29,rad*1.06,high*2.13,i+.66);
   }
  }else{
   const profile=profiles[line.kind];if(!profile)continue;
   if(line.kind==='fence'&&line.height){
    const base=line.base||0,h=line.height-base,shade=line.color||'#475053',count=Math.ceil(len/.205);
    for(let i=0;i<=count;i++){
     const x=a[0]+dx*i/count,z=a[1]+dz*i/count,thick=i%10?.017:.063;
     box([x,z],[x+thick,z],thick,h,shade,base)
    }
    for(let i=0;i<=5;i++)box(a,b,.02,i===5?.042:.015,shade,base+h*i/5)
   }else if(line.kind==='fence'||line.kind==='guard_rail'){
    const n=Math.max(1,Math.ceil(len/2.15));
    for(let i=0;i<=n;i++){const t=i/n,x=a[0]+dx*t,z=a[1]+dz*t;box([x,z],[x+.04,z+.01],.09,line.kind==='fence'?1.08:.69,line.kind==='fence'?'#555d60':'#4d5557')}
    if(line.kind==='fence'){box(a,b,.045,.055,'#81898a',.33);box(a,b,.045,.055,'#81898a',.78)}else box(a,b,.055,.065,profile[2],.56)
   }else {
    let h=line.height||profile[1],w=line.width||profile[0],start=line.base||0;
    box(a,b,w,h-start,line.color||profile[2],start);
    if(line.height)box(a,b,w+.045,.045,'#b7b3a4',h)
   }
  }
 }
 // OSM point bollards; gate arms are not guessed because their orientation/state is absent.
 for(const b of barriers){
  if(!b.blocks)continue;
  const w=b.kind==='bollard'?.17:.15;
  box([b.x-w/2,b.z],[b.x+w/2,b.z],w,.78,'#4a5051');
  box([b.x-w/2,b.z],[b.x+w/2,b.z],w+.02,.065,'#ece4cf',.65);
  if(b.kind==='cycle_barrier'){
   box([b.x-.58,b.z],[b.x+.58,b.z],.095,.14,'#ba4032',.76);
   box([b.x-.21,b.z],[b.x+.21,b.z],.11,.151,'#f1ebdb',.755)
  }
 }
 for(const g of branches.values())displayBlock(buffer(g),leafMat);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide});
 for(const [key,g] of batches){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3));geo.computeVertexNormals();const mesh=displayBlock(geo,mat);mesh.name='Jardin et barrières OSM '+key}
}
gardenLandscape();

const gardenCollisionGrid=new Map(),gardenLineGrid=new Map(),gardenCellSize=16;
function gardenSegDist2(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz;
 const t=den?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/den)):0;
 const ex=x-a[0]-t*dx,ez=z-a[1]-t*dz;return ex*ex+ez*ez
}
function gardenIndexSeg(grid,seg,margin){
 const dx=seg.b[0]-seg.a[0],dz=seg.b[1]-seg.a[1],count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/12));
 for(let n=0;n<count;n++){
  const t0=n/count,t1=(n+1)/count,part={...seg,a:[seg.a[0]+dx*t0,seg.a[1]+dz*t0],b:[seg.a[0]+dx*t1,seg.a[1]+dz*t1]};
  const x0=Math.floor((Math.min(part.a[0],part.b[0])-margin)/gardenCellSize),x1=Math.floor((Math.max(part.a[0],part.b[0])+margin)/gardenCellSize);
  const z0=Math.floor((Math.min(part.a[1],part.b[1])-margin)/gardenCellSize),z1=Math.floor((Math.max(part.a[1],part.b[1])+margin)/gardenCellSize);
  for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){const key=ix+':'+iz;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(part)}
 }
}
for(const b of (gardens.barriers||[]))if(b.blocks){
 const key=Math.floor(b.x/gardenCellSize)+':'+Math.floor(b.z/gardenCellSize);
 if(!gardenCollisionGrid.has(key))gardenCollisionGrid.set(key,[]);
 gardenCollisionGrid.get(key).push(b);
}
for(const line of (gardens.lines||[]))if(line.blocks)for(let i=1;i<line.p.length;i++){
 const seg={a:line.p[i-1],b:line.p[i],kind:line.kind};gardenIndexSeg(gardenLineGrid,seg,.7)
}
function gardenBlocked(x,z,r=0){
 const reach=Math.max(0,r)+.8,ix=Math.floor(x/gardenCellSize),iz=Math.floor(z/gardenCellSize),span=Math.ceil(reach/gardenCellSize);
 for(let gx=ix-span;gx<=ix+span;gx++)for(let gz=iz-span;gz<=iz+span;gz++){
  const list=gardenCollisionGrid.get(gx+':'+gz);if(!list)continue;
  for(const b of list){const rr=r+(b.kind==='bollard' ? 0.28 : 0.68),dx=x-b.x,dz=z-b.z;if(dx*dx+dz*dz<rr*rr)return true}
 }
 for(let gx=ix-span;gx<=ix+span;gx++)for(let gz=iz-span;gz<=iz+span;gz++){
  const list=gardenLineGrid.get(gx+':'+gz);if(!list)continue;
  for(const s of list){const rr=r+(s.demi||{hedge:.36,fence:.11,wall:.23,retaining_wall:.27,guard_rail:.14,city_wall:.34}[s.kind]||.2);if(gardenSegDist2(x,z,s.a,s.b)<rr*rr)return true}
 }
 return false;
}
