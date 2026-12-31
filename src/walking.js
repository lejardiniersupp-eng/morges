// Marche de promenade sur les cheminements OSM et les axes piétons du centre.
// updatePedestrians(dt) doit être appelée depuis population(dt) après les voitures.
const walkGraph=(()=>{
 const snap=1.72,cell=2.25,bins=new Map(),nodes=[],edges=[],seen=new Map();
 const trafficKinds=new Set(['minor','primary','secondary','tertiary','service','busway','motorway','track']),roadCell=24,roadBuckets=new Map(),carriageways=[];
 const bin=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 const roadBin=(x,z)=>Math.floor(x/roadCell)+','+Math.floor(z/roadCell);
 // Road centre lines from the survey are expanded to their carriageway width.
 // Keep sidewalk centre-lines outside this mask and never snap opposite sides together.
 for(let [kind,width,flat] of city.ways)if(trafficKinds.has(kind))for(let i=2;i<flat.length;i+=2){
  let a=[flat[i-2],flat[i-1]],b=[flat[i],flat[i+1]],half=clamp(width*.5+.27,1.05,7.8),id=carriageways.length;
  carriageways.push({a,b,half});
  let l=Math.floor((min(a[0],b[0])-half)/roadCell),r=Math.floor((max(a[0],b[0])+half)/roadCell),t=Math.floor((min(a[1],b[1])-half)/roadCell),u=Math.floor((max(a[1],b[1])+half)/roadCell);
  for(let gx=l;gx<=r;gx++)for(let gz=t;gz<=u;gz++){let k=gx+','+gz;if(!roadBuckets.has(k))roadBuckets.set(k,[]);roadBuckets.get(k).push(id)}
 }
 // Un tronçon OSM peut être décalé par rapport à l'enrobé relevé.
 // Indexer les raccords de chaussée et toutes les traversées. Les passants
 // en promenade ne doivent pas y attendre ni y faire demi-tour.
 const debouches=new Map();
 function zone(contour){
  const [x0,z0,x1,z1]=bounds(contour);
  for(let i=Math.floor(x0/roadCell);i<=Math.floor(x1/roadCell);i++)
   for(let j=Math.floor(z0/roadCell);j<=Math.floor(z1/roadCell);j++){
    const k=i+','+j;
    if(!debouches.has(k))debouches.set(k,[]);
    debouches.get(k).push(contour)
   }
 }
 for(const contour of trottoirs.aprons||[])zone(contour);
 for(const p of passagePoints){
  const c=cos(p.a),s=sin(p.a),d=max(2.25,(p.depth||3.9)*.5+.22),l=p.w*.5+.2;
  zone([[-d,-l],[d,-l],[d,l],[-d,l]].flatMap(([u,v])=>[p.x+c*u-s*v,p.z+s*u+c*v]))
 }
 function inCarriageway(x,z){
  for(const p of debouches.get(roadBin(x,z))||[]){
   let inside=false;
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>z)!==(p[j+1]>z)&&x<p[i]+(z-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1]))inside=!inside
   }
   if(inside)return true
  }
  if(gareBusLane(x,z,.22)||snackInside(x,z))return true;
  for(let id of roadBuckets.get(roadBin(x,z))||[]){let r=carriageways[id],dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],t=clamp(((x-r.a[0])*dx+(z-r.a[1])*dz)/(dx*dx+dz*dz||1),0,1),px=r.a[0]+t*dx,pz=r.a[1]+t*dz;
   if((x-px)**2+(z-pz)**2<r.half*r.half)return true
  }
  return false
 }
 function clearJoin(x,z,u,v){let len=hypot(u-x,v-z),n=max(2,Math.ceil(len/.33));for(let j=0;j<=n;j++){let t=j/n;if(inCarriageway(x+(u-x)*t,z+(v-z)*t))return false}return true}
 function node(x,z){
  let gx=Math.floor(x/cell),gz=Math.floor(z/cell),best=-1,best2=snap*snap;
  for(let a=gx-1;a<=gx+1;a++)for(let b=gz-1;b<=gz+1;b++)for(let id of bins.get(a+','+b)||[]){
   let p=nodes[id],d=(p.x-x)**2+(p.z-z)**2;if(d<best2&&clearJoin(x,z,p.x,p.z)){best=id;best2=d}
  }
  if(best>=0)return best;
  let id=nodes.length;nodes.push({x,z,links:[]});let k=bin(x,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(id);return id
 }
 function clearLine(x,z,u,v,rad=.21){
  let len=hypot(u-x,v-z),n=max(1,Math.ceil(len/.8));
  for(let j=0;j<=n;j++){let t=j/n,px=x+(u-x)*t,pz=z+(v-z)*t;
   if(inCarriageway(px,pz)||obstacle(px,pz,rad,0,groundY(px,pz))||occupied(px,pz,.39,null))return false;
   for(let c of cruise)if(c.x<9000&&hypot(px-c.x,pz-c.z)<1.55)return false
  }
  return true
 }
 function addLine(line,source){
  for(let i=1;i<line.length;i++){
   let [x,z]=line[i-1],[u,v]=line[i],len=hypot(u-x,v-z);if(len<.65||len>145)continue;
   let na=node(x,z),nb=node(u,v);if(na===nb)continue;
   if(!clearJoin(nodes[na].x,nodes[na].z,nodes[nb].x,nodes[nb].z)||!clearLine(nodes[na].x,nodes[na].z,nodes[nb].x,nodes[nb].z))continue;
   let key=na<nb?na+':'+nb:nb+':'+na;if(seen.has(key)){let existing=edges[seen.get(key)];existing.source=min(existing.source,source);continue}
   const id=edges.length,e={a:na,b:nb,len:hypot(nodes[nb].x-nodes[na].x,nodes[nb].z-nodes[na].z),source};
   if(e.len<.65)continue;seen.set(key,id);edges.push(e);nodes[na].links.push(id);nodes[nb].links.push(id)
  }
 }
 // `city.ways` garde les vraies lignes OSM de chemin, y compris celles de moins
 // de 12 m absentes des trajectoires de circulation. Les trottoirs longeant les
 // rues puis les deux promenades de Shops complètent ce graphe au centre.
 for(let [kind,width,flat] of city.ways)if(kind==='path'){
  let line=[];for(let j=0;j<flat.length;j+=2)line.push([flat[j],flat[j+1]]);addLine(line,0)
 }
 for(let p of pavementLines)addLine(p,0);
 for(let p of roads.walk)addLine([[p[0],p[1]],[p[2],p[3]]],1);
 for(let line of (typeof shops!=='undefined'&&shops.axes||[]))addLine(line,2);
 bins.clear();seen.clear();
 return {nodes,edges,clearLine,clearJoin}
})();
const walkers=peds.map((npc,i)=>({npc,id:i,edge:-1,progress:0,dir:1,wait:0,active:false,walkSpeed:1.08+.11*(i%5),last:-1}));
function walkHeight(x,z){let base=groundY(x,z);return centralCut(x,z,1)?base:level(x,z,base)}
function nearPedEdge(px,pz,walker){
 let best=34*34,bestId=-1,progress=0,center=null;
 // Recentre chaque passant sur un cheminement local sûr, puis le laisse suivre les connexions.
 for(let i=0;i<walkGraph.edges.length;i++){
  let e=walkGraph.edges[i],a=walkGraph.nodes[e.a],b=walkGraph.nodes[e.b],dx=b.x-a.x,dz=b.z-a.z,den=e.len*e.len;
  let t=clamp(((px-a.x)*dx+(pz-a.z)*dz)/den,0,1),x=a.x+dx*t,z=a.z+dz*t,d=(x-px)**2+(z-pz)**2;
  if(d<best&&hypot(x-X,z-Z)>5.6){best=d;bestId=i;progress=e.len*t;center=[x,z]}
 }
 if(bestId<0)return false;
 for(let other of walkers)if(other!==walker&&other.active){
  let e=walkGraph.edges[other.edge];if(!e)continue;
  let a=walkGraph.nodes[e.a],b=walkGraph.nodes[e.b],t=clamp(other.progress/e.len,0,1),ox=a.x+(b.x-a.x)*t,oz=a.z+(b.z-a.z)*t;
  if(hypot(ox-center[0],oz-center[1])<3.2)bestId=-1
 }
 if(bestId<0)return false;
 let e=walkGraph.edges[bestId];walker.edge=bestId;walker.progress=progress;walker.dir=rnd()<.5?1:-1;walker.last=-1;walker.wait=rnd()*.7;walker.active=true;return true
}
function pointOnWalk(w){let e=walkGraph.edges[w.edge];if(!e)return null;let a=walkGraph.nodes[e.a],b=walkGraph.nodes[e.b],t=clamp(w.progress/e.len,0,1);return [a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t]}
function nextWalkEdge(w,nodeId){
 let links=walkGraph.nodes[nodeId]?.links||[],options=links.filter(k=>k!==w.edge&&k!==w.last),pickFrom=options.length?options:links.filter(k=>k!==w.edge);
 if(!pickFrom.length){w.dir*=-1;return}
 let total=0,weights=pickFrom.map(id=>{let e=walkGraph.edges[id],other=e.a===nodeId?e.b:e.a,prev=walkGraph.nodes[other];let bearing=Math.atan2(prev.x-walkGraph.nodes[nodeId].x,walkGraph.nodes[nodeId].z-prev.z);let current=walkGraph.edges[w.edge],at=walkGraph.nodes[nodeId],from=current.a===nodeId?walkGraph.nodes[current.b]:walkGraph.nodes[current.a],incoming=Math.atan2(at.x-from.x,from.z-at.z);let turn=Math.abs(Math.atan2(Math.sin(bearing-incoming),Math.cos(bearing-incoming)));let weight=.32+Math.exp(-turn*1.2);if(id===w.last)weight*=.18;total+=weight;return weight});
 let r=rnd()*total,id=pickFrom.at(-1);for(let i=0;i<pickFrom.length;i++)if((r-=weights[i])<=0){id=pickFrom[i];break}
 let e=walkGraph.edges[id];w.last=w.edge;w.edge=id;w.dir=e.a===nodeId?1:-1;w.progress=w.dir>0?0:e.len;
 if(rnd()<.19&&e.len>4)w.wait=.38+rnd()*.72
}
function updatePedestrians(dt){
 if(!walkGraph.edges.length){for(let w of walkers)w.npc.g.visible=false;return}
 const visibleRange=eco?45:78,maxVisible=LEGER?7:eco?3:peds.length;let visible=0;
 for(let w of walkers){
  let pt=w.active?pointOnWalk(w):null;
  if(pt&&hypot(pt[0]-X,pt[1]-Z)>105){w.active=false;pt=null}
  if(!pt&&w.retry>elapsed){w.npc.g.visible=false;continue}
  if(!pt){w.retry=elapsed+.45;let start=nearPedEdge(X+(rnd()-.5)*41,Z+(rnd()-.5)*41,w);pt=start?pointOnWalk(w):null}
  if(!pt){w.npc.g.visible=false;continue}
  if(w.wait>0)w.wait=max(0,w.wait-dt);
  let left=dt;
  while(left>.001&&w.wait<=0){
   let e=walkGraph.edges[w.edge];if(!e){w.active=false;break}
   let toward=w.dir>0?e.len-w.progress:w.progress;
   if(toward<.04){let vertex=w.dir>0?e.b:e.a;nextWalkEdge(w,vertex);continue}
   let step=min(toward,w.walkSpeed*left),old=pointOnWalk(w);w.progress+=w.dir*step;let dest=pointOnWalk(w);
   let crowdStop=false;if(dest){let py=walkHeight(dest[0],dest[1]);for(let other of walkers)if(other!==w&&other.npc.g.visible&&abs(other.npc.g.position.y-py)<1.15&&hypot(other.npc.g.position.x-dest[0],other.npc.g.position.z-dest[1])<1.22){crowdStop=true;break}}
   if(!crowdStop&&dest&&typeof window!=='undefined')for(let body of window.morgesGuideBodies||[])if(body.g.visible&&abs(body.g.position.y-walkHeight(dest[0],dest[1]))<1.15&&hypot(body.g.position.x-dest[0],body.g.position.z-dest[1])<1.3){crowdStop=true;break}
   if(!dest||crowdStop||(hypot(dest[0]-X,dest[1]-Z)<1.04&&hypot(dest[0]-X,dest[1]-Z)<hypot(old[0]-X,old[1]-Z))||!walkGraph.clearLine(old[0],old[1],dest[0],dest[1],.19)){
    // A moving vehicle or a newly occupied edge gives the walker room to pause.
    if(w.wait<=0)w.wait=.48+rnd()*.55;
    w.progress-=w.dir*step;w.dir*=-1;left=0;break
   }
   left-=step/w.walkSpeed;
   if(step>=toward-.04){let vertex=w.dir>0?e.b:e.a;nextWalkEdge(w,vertex)}
  }
  pt=pointOnWalk(w);if(!pt){w.npc.g.visible=false;continue}
  let d=hypot(pt[0]-X,pt[1]-Z);if(d>visibleRange||visible>=maxVisible){w.npc.g.visible=false;continue}visible++;
  let e=walkGraph.edges[w.edge],a=walkGraph.nodes[e.a],b=walkGraph.nodes[e.b],dx=b.x-a.x,dz=b.z-a.z,angle=Math.atan2(dx,-dz)+(w.dir<0?pi:0);
  w.npc.g.visible=true;w.npc.pose(pt[0],pt[1],angle,elapsed*3.1+w.id*1.87,w.wait>0?0:w.walkSpeed,walkHeight(pt[0],pt[1]))
 }
}
