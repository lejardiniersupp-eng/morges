// Batches fine grass blades by small world tiles and keeps only nearby green tiles.
const meadowTileSize=22,meadowSpacing=.39,meadowRange=58,meadowCell=24;
function meadowRing(ring){
 if(!ring?.length)return [];
 return typeof ring[0]==='number'?Array.from({length:Math.floor(ring.length/2)},(_,i)=>[ring[i*2],ring[i*2+1]]):ring
}
function meadowBounds(rings){
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
 for(const ring of rings||[])for(const q of ring||[]){l=min(l,q[0]);r=max(r,q[0]);t=min(t,q[1]);b=max(b,q[1])}
 return [l,t,r,b]
}
function meadowArea(rings){
 if(!rings?.length)return null;const normalized=rings.map(meadowRing),bounds=meadowBounds(normalized);
 return bounds[0]===Infinity?null:{rings:normalized,bounds}
}
function meadowContains(rings,x,z){
 let inside=false;
 for(const p of rings){
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const a=p[i],b=p[j];if(((a[1]>z)!==(b[1]>z))&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit
  }
  if(hit)inside=!inside
 }
 return inside
}
function meadowGrid(areas,cell=meadowCell){
 const grid=new Map();
 for(const area of areas){
  const [l,t,r,b]=area.bounds;if(!Number.isFinite(l))continue;
  for(let ix=Math.floor(l/cell);ix<=Math.floor(r/cell);ix++)for(let iz=Math.floor(t/cell);iz<=Math.floor(b/cell);iz++){
   const key=ix+':'+iz;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(area)
  }
 }
 return grid
}
const meadowZones=[],meadowBlockedZones=[];
for(const [kind,...rings] of city.zones){
 const area=meadowArea(rings);if(!area)continue;
 if(['grass','wood','cemetery','playground','residential'].includes(kind))meadowZones.push(area);
 if(['lake','pool','wetland','paving','railway','sand'].includes(kind))meadowBlockedZones.push(area)
}
for(const bed of gardens.beds||[]){const area=meadowArea([bed.p||[]]);if(area)meadowZones.push(area)}
// Aux carrefours, les zébras débordent souvent de l'axe OSM. Inclure le
// raccord et les extrémités obliques dans le même index que les sols durs.
for(const p of passagePoints){
 const u=cos(p.a),v=sin(p.a);
 // Rue du Centre, un talus cartographié déborde sur la voie d'approche.
 if(hypot(p.x+1606.58,p.z-16.16)<1.7){
  const approche=[[-16,-4.47],[-1,-3.4],[-1,3.4],[-16,2.95]];
  meadowBlockedZones.push(meadowArea([approche.map(([t,s])=>[p.x+t*u-s*v,p.z+t*v+s*u])]))
 }
 let t=(p.depth||3.9)*.5;
 for(const pair of Object.values(p.extremites||[]))if(pair)t=max(t,abs(pair[0]),abs(pair[1]));
 const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
  const a=i*(t+.18),b=j*(p.w*.5+.21);
  return [p.x+a*u-b*v,p.z+a*v+b*u]
 });
 meadowBlockedZones.push(meadowArea([ring]))
}
for(const p of trottoirs.aprons||[])if(p.length>=6)meadowBlockedZones.push(meadowArea([p]));
if(typeof zonesDallees!=='undefined')for(const p of zonesDallees)meadowBlockedZones.push(meadowArea([p]));
const meadowGreenGrid=meadowGrid(meadowZones),meadowBlockGrid=meadowGrid(meadowBlockedZones);
const meadowHouseAreas=city.houses.map(([height,p])=>meadowArea([p])).filter(Boolean),meadowHouseGrid=meadowGrid(meadowHouseAreas);
const meadowRoadCell=12,meadowRoads=new Map();
for(const [kind,width,p] of city.ways){
 if(!p||p.length<4 )continue;
 const margin=max(.45,(+width||1)*.5+.24);
 for(let i=2;i<p.length;i+=2){
  const a=[p[i-2],p[i-1]],b=[p[i],p[i+1]],seg={a,b,margin};
  const l=min(a[0],b[0])-margin,r=max(a[0],b[0])+margin,t=min(a[1],b[1])-margin,bt=max(a[1],b[1])+margin;
  for(let ix=Math.floor(l/meadowRoadCell);ix<=Math.floor(r/meadowRoadCell);ix++)for(let iz=Math.floor(t/meadowRoadCell);iz<=Math.floor(bt/meadowRoadCell);iz++){
   const key=ix+':'+iz;if(!meadowRoads.has(key))meadowRoads.set(key,[]);meadowRoads.get(key).push(seg)
  }
 }
}
function meadowInGrid(grid,cell,x,z){
 for(const area of grid.get(Math.floor(x/cell)+':'+Math.floor(z/cell))||[]){
  const [l,t,r,b]=area.bounds;if(x>=l&&x<=r&&z>=t&&z<=b&&meadowContains(area.rings,x,z))return true
 }
 return false
}
function meadowOnRoad(x,z){
 const seen=new Set(),list=meadowRoads.get(Math.floor(x/meadowRoadCell)+':'+Math.floor(z/meadowRoadCell))||[];
 for(const s of list){
  if(seen.has(s))continue;seen.add(s);
  const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],den=dx*dx+dz*dz;
  const u=den?clamp(((x-s.a[0])*dx+(z-s.a[1])*dz)/den,0,1):0;
  const ex=x-s.a[0]-u*dx,ez=z-s.a[1]-u*dz;
  if(ex*ex+ez*ez<s.margin*s.margin)return true
 }
 return false
}
function meadowAt(x,z){
 return !solDur(x,z)&&!ilotDur(x,z)&&!hallesDur(x,z)&&walkSurface(x,z)===null&&meadowInGrid(meadowGreenGrid,meadowCell,x,z)&&
  !meadowInGrid(meadowBlockGrid,meadowCell,x,z)&&
  !meadowInGrid(meadowHouseGrid,meadowCell,x,z)&&!meadowOnRoad(x,z)
}
const meadowMaterial=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,metalness:0});
const meadowLive=new Map();
function meadowSeed(tx,tz){let s=(Math.imul(tx|0,73856093)^Math.imul(tz|0,19349663)^0x6d2b79f5)>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function meadowTile(tx,tz){
 const x0=tx*meadowTileSize,z0=tz*meadowTileSize,rand=meadowSeed(tx,tz),positions=[],colors=[];
 const shades=[[.044,.083,.018],[.07,.115,.03],[.088,.135,.04],[.103,.14,.047],[.05,.097,.03]];
 for(let z=z0+.32;z<z0+meadowTileSize-.32;z+=meadowSpacing)for(let x=x0+.32;x<x0+meadowTileSize-.32;x+=meadowSpacing){
  const px=x+(rand()-.5)*.46,pz=z+(rand()-.5)*.46;if(!meadowAt(px,pz))continue;
  const base=groundY(px,pz)-.014,n=4+(rand()*3|0);
  for(let i=0;i<n;i++){
   const a=rand()*Math.PI*2,h=.058+rand()*.117,w=.008+rand()*.009,lean=(rand()-.5)*.145;
   const lx=Math.cos(a)*w,lz=Math.sin(a)*w,dx=Math.cos(a+Math.PI/2),dz=Math.sin(a+Math.PI/2),col=shades[rand()*shades.length|0];
   positions.push(px-lx,base,pz-lz,px+lx,base,pz+lz,px+dx*lean,base+h,pz+dz*lean);
   colors.push(...col.map(v=>v*.45),...col.map(v=>v*.58),...col)
  }
 }
 if(!positions.length)return null;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,meadowMaterial);mesh.name='Touffes d’herbe '+tx+':'+tz;mesh.frustumCulled=true;scene.add(mesh);return mesh
}
function meadowView(X,Z){
 const cx=Math.floor(X/meadowTileSize),cz=Math.floor(Z/meadowTileSize),reach=Math.ceil(meadowRange/meadowTileSize),keep=new Set();
 for(let tx=cx-reach;tx<=cx+reach;tx++)for(let tz=cz-reach;tz<=cz+reach;tz++){
  const px=(tx+.5)*meadowTileSize,pz=(tz+.5)*meadowTileSize;if(hypot(px-X,pz-Z)>meadowRange+meadowTileSize*.72)continue;
  const key=tx+':'+tz;keep.add(key);if(!meadowLive.has(key)){const mesh=meadowTile(tx,tz);meadowLive.set(key,mesh)}
 }
 for(const [key,mesh] of meadowLive)if(!keep.has(key)){if(mesh){scene.remove(mesh);mesh.geometry.dispose()}meadowLive.delete(key)}
}
