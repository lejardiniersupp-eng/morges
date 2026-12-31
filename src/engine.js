// All positions are in metres relative to the castle. North is negative Z.
const grid=new Map(),blockKey=(x,z)=>Math.floor(x/20)*10000+Math.floor(z/20);
function register(obj,[x,z,u,v]){
 for(let i=Math.floor((x-2)/20);i<=Math.floor((u+2)/20);i++)
 for(let j=Math.floor((z-2)/20);j<=Math.floor((v+2)/20);j++){
  let k=i*10000+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(obj)
 }
}
function barrier(p,h,holes=[]){
 let bbox=bounds(p),inner=new Path2D();for(let q of holes)trace(inner,q);register({p,h,bbox,inner},bbox)
}
for(const [x,z,r] of terraceObstacles)post(x,z,r,1);
for(let [h,p,rect,holes] of city.houses)barrier(p===city.houses[1516][1]?snackOutline():p,h+2,holes);
for(const [contour,h] of ailesPleines)barrier(contour,h);
for(let [x,z] of arcadePosts)post(x,z,.19,3.4);

function post(x,z,r,h){register({x,z,r,h},[x-r,z-r,x+r,z+r])}

for(let [x,z,h] of city.trees)post(x,z,.39,h);

for(let [x,z] of roads.lights)if(!inCut(x,z))post(x,z,.14,5);
const waterTest=canvas(1).getContext('2d');
function obstacle(x,z,r,y=0,base=playerLevel){
 if(snackZone(x,z)&&snackHit(x,z,r,y))return true;
 if(x< -195&&x> -238&&z> -402&&z< -345){
  if(riviereHit(x,z,r,base,y))return true;
  if(riviereLevel(x,z)!==null)return r>.7
 }
 if(x< -1214&&x> -1257&&z>459&&z<484){
  if(molliauHit(x,z,r,base,y))return true;
  if(molliauLevel(x,z,base)!==null&&molliauDeck(molliauLocal(x,z)[0])-groundY(x,z)>1.25)return r>.7
 }
 if(ilotObstacle(x,z,r,y,base)||hallesObstacle(x,z,r,y,base))return true;
 let stationHit=stationObstacle(x,z,r,y,base);
 if(stationHit!==null)return stationHit;
 if(vergeBlocked(x,z,r,base,y))return true;
 if(moulinArea(x,z)&&y<1.1){
  if(moulinBlocked(x,z,r))return true;
  if(moulinSurface(x,z)!==null)return r>.7
 }
 if(r>.7&&y<1&&arcadeFootprint(x,z))return true;
 if(abs(base-groundY(x,z))<2&&((y<1.45&&gardenBlocked(x,z,r))||(y===0&&barriereAcces(x,z,r))))return true;
 if(x< -2028||x>1640||z< -2120||z>1180)return true;
 if(y===0&&waterTest.isPointInPath(lake,x,z,'evenodd')&&(r>.7||pontonY(x,z,.12)===null))return true;
 if(centralCut(x,z,1)&&base<3.38&&y<3.7){
  let [s,n]=centralLocal(x,z);
  if(s> -16&&s<33&&abs(n-.4)>4.03-r)return true
 }
 if(inCut(x,z)&&base<8.5&&y<5){
  let q=-.616*(x+258)+.788*(z+479);
  if(abs(q+8.68)<r+.29||abs(q-14.9)<r+.29)return true
 }
 for(let o of grid.get(blockKey(x,z))||[]){
  if(o.h<y)continue;
  if(!o.p){
   if(vueSeule)continue; // la caméra ignore troncs et poteaux (vue.js)
   let rad=y>2&&o.r===.39?min(2.6,o.h/4):o.r;
   if((o.x-x)**2+(o.z-z)**2<(r+rad)**2)return true;
   continue
  }
  let [l,t,u,v]=o.bbox;if(x<l-r||x>u+r||z<t-r||z>v+r)continue;
  let p=o.p,inside=false;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   let a=p[j],b=p[j+1],dx=p[i]-a,dz=p[i+1]-b;
   if((b>z)!==(p[i+1]>z)&&x<a+(z-b)*dx/dz)inside=!inside;
   let f=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
   if((a+dx*f-x)**2+(b+dz*f-z)**2<r*r)return true
  }
  if(inside&&!waterTest.isPointInPath(o.inner,x,z,'evenodd'))return true
 }
 return false
}
const {nodes,edges,stops}=roads,links=Array.from({length:nodes.length/2},()=>[]);
for(let j=0;j<edges.length;j+=2){
 let a=edges[j],b=edges[j+1],d=hypot(nodes[a*2]-nodes[b*2],nodes[a*2+1]-nodes[b*2+1]);
 let clear=true;
 for(let k=0;k<d;k+=1.1){
  let f=k/d,x=nodes[a*2]*(1-f)+nodes[b*2]*f,z=nodes[a*2+1]*(1-f)+nodes[b*2+1]*f;
  if(restrictedAccess(x,z,1)||gardenBlocked(x,z,1)){clear=false;break}
 }
 if(clear){links[a].push([b,d]);links[b].push([a,d])}
}
function nearest(x,z,free=false){
 let best=Infinity,index=0;
 for(let i=0;i<nodes.length;i+=2){
  let u=nodes[i],v=nodes[i+1],r=(u-x)**2+(v-z)**2;
  if(links[i/2].length&&r<best&&(!free||!obstacle(u,v,1.18)&&!occupied(u,v,1.3))){best=r;index=i/2}
 }
 return index
}
// Offset only the lanes that cross a physical refuge. The source network
// encodes the axis of the street, which would direct cars into the bollards.
const islandsOnRoad=passagePoints.filter(p=>p.island).concat(mesures.ilots,[
 {x:371.51,z:-733.925,a:-.8724,island:1.58},
 {x:-630.55,z:-1283.53,a:1.48,island:1.57}
]);
function laneAtRefuge(x,z,dx,dz){
 for(let p of islandsOnRoad){
  const u=x-p.x,v=z-p.z;if(abs(u)>14||abs(v)>14)continue;
  const a=cos(p.a),b=sin(p.a),along=abs(u*a+v*b),side=v*a-u*b;
  if(along>=12||abs(side)>3.7)continue;
  const dir=dx*a+dz*b;
  if(abs(dir)<.55*hypot(dx,dz))continue;
  const t=clamp((12-along)/6,0,1);
  const shift=(Math.sign(dir)*(p.island*.5+1.36)-side)*t*t*(3-2*t);
  return [x-b*shift,z+a*shift]
 }
 return [x,z]
}
function routePastRefuges(points){
 if(points.length<2)return points;
 const out=[];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[tx,tz]=points[i],dx=tx-x,dz=tz-z;
  const near=islandsOnRoad.some(p=>p.x>=min(x,tx)-14&&p.x<=max(x,tx)+14&&p.z>=min(z,tz)-14&&p.z<=max(z,tz)+14);
  const n=near?max(1,Math.ceil(hypot(dx,dz)/.85)):1;
  for(let j=0;j<n;j++)out.push(near?laneAtRefuge(x+dx*j/n,z+dz*j/n,dx,dz):[x,z])
 }
 out.push(points.at(-1));return out
}
let route=[],distance=0,aim=null,stage=0,mission=false,lastNode=-1;
function navigate(dest){
 aim=dest;lastNode=-1;route=[];distance=0;
 if(!aim)return;
 let src=nearest(X,Z),end=nearest(aim[1],aim[2]),dist=new Float64Array(links.length).fill(Infinity),from=new Int32Array(links.length).fill(-1);
 let q=[src];dist[src]=0;
 while(q.length){
  let index=0;for(let j=1;j<q.length;j++)if(dist[q[j]]<dist[q[index]])index=j;
  let at=q[index];q[index]=q[q.length-1];q.pop();
  if(at===end)break;
  for(let [b,d] of links[at])if(dist[at]+d<dist[b]){
   if(dist[b]===Infinity)q.push(b);
   dist[b]=dist[at]+d;from[b]=at
  }
 }
 for(let j=end;j>=0;j=from[j])route.push([nodes[j*2],nodes[j*2+1]]);
 route=routePastRefuges(route.reverse());lastNode=src;distance=dist[end]
}
function steer(a,b,f){return a+Math.atan2(sin(b-a),cos(b-a))*f}
const hero=person(true),parked=roads.park.map(([x,z,a],i)=>({x,z,a,id:i%8,index:i}));
// Preserve save indices when a new barrier rules out an old parking space.
function obstructedParking(c){
 // Ces deux anciennes places tombent dans une vitrine et sur la place
 // des Philosophes. Garder l'index de sauvegarde et les voitures déplacées.
 if(hypot(c.x+32.23,c.z+246.99)<.24||hypot(c.x-239.13,c.z+356.19)<.24)return true;
 for(let t of [-1.28,0,1.28]){
  let x=c.x+sin(c.a)*t,z=c.z-cos(c.a)*t;
  if(gareBusLane(x,z,.83)||gardenBlocked(x,z,.89)||restrictedAccess(x,z,.89))return true
 }
 return false
}
for(let p of parked)p.hidden=p.index!==0&&obstructedParking(p);
const cruise=roads.traffic.map((line,id)=>{
 let size=[0];for(let i=2;i<line.length;i+=2)size.push(size.at(-1)+hypot(line[i]-line[i-2],line[i+1]-line[i-1]));
 return {line,size,s:size.at(-1)*rnd(),id:id%8,index:-1,x:9999,z:9999,a:0}
});
const peds=Array.from({length:7},(_,i)=>person(false,i)),carPool=autos.map(()=>[]);
let playerLevel=groundY(36.72,43.7);
let X=36.72,Z=43.7,heading=.35,bearing=.257,speed=0,car=null,camHigh=false,drag=null,pitch=.218,legTime=0,pace=0,elapsed=0,mode='',corner=0,freeCam=0,collideTime=0,distCam=7,tipTime=0,roadName='Place de la Navigation';
const keys=new Set(),saveKey='morges.leman.3';
function nearestCar(){
 let best=5.4,c=null;
 for(let p of parked){if(p.hidden||p.pris)continue;let d=hypot(X-p.x,Z-p.z);if(d<best){best=d;c=p}}
 return c
}
function occupied(x,z,r,except=car){
 for(let c of parked){
  if(c.hidden||c===except||abs(c.x-x)>4||abs(c.z-z)>4)continue;
  let dx=x-c.x,dz=z-c.z;
  if(abs(dx*cos(c.a)+dz*sin(c.a))<.95+r&&abs(dx*sin(c.a)-dz*cos(c.a))<2.12+r)return true
 }
 return false
}
function humanNear(x,z,y,r,skip=null){
 for(let npc of peds){let g=npc.g;if(npc===skip||!g.visible||abs(g.position.y-y)>1.1)continue;if(hypot(g.position.x-x,g.position.z-z)<r)return true}
 for(let npc of (typeof window!=='undefined'&&window.morgesGuideBodies)||[]){let g=npc.g;if(!g.visible||abs(g.position.y-y)>1.1)continue;if(hypot(g.position.x-x,g.position.z-z)<r)return true}
 return false
}
function humanPathBlocked(x,z,u,v,y,r){
 const dx=u-x,dz=v-z,n=max(1,Math.ceil(hypot(dx,dz)/.42)),people=[...peds.map(p=>p.g),...((typeof window!=='undefined'&&window.morgesGuideBodies)||[]).map(p=>p.g)];
 for(let g of people){if(!g.visible)continue;let startY=level(x,z,y);if(abs(g.position.y-startY)>1.1)continue;
  let ax=x-g.position.x,az=z-g.position.z,d0=hypot(ax,az);
  // Once already close, allow a radial step away so players never get trapped.
  if(d0<r&&ax*dx+az*dz>=-.015)continue;
  for(let i=0;i<=n;i++){let t=i/n,px=x+dx*t,pz=z+dz*t;if(abs(g.position.y-level(px,pz,y))<=1.1&&hypot(px-g.position.x,pz-g.position.z)<r)return true}
 }
 return false
}
function blocked(x,z,a){
 if(!car)return obstacle(x,z,.35)||galleryLeafHit(x,z,.35)||occupied(x,z,.34);
 for(let d of [-1.17,0,1.17]){
  let u=x+d*sin(a),v=z-d*cos(a);
  if(obstacle(u,v,.91)||occupied(u,v,.86))return true
 }
 return false
}
function align(){if(car){car.x=X;car.z=Z;car.a=heading}}
function interact(){
 if(mode)return;
 if(!car){
  let c=nearestCar();
  if(!c){tell('Approche-toi d’une voiture garée');return}
  car=c;X=c.x;Z=c.z;heading=c.a;speed=0;freeCam=0;playerLevel=groundY(X,Z);
  tell('Au volant  ·  Espace pour déraper');status()
 }else{
  if(abs(speed)>3){tell('Ralentis pour descendre');return}
  for(let d of [1.72,2.3,3.2,4.2])for(let s of [-1,1,0,2]){
   let a=heading+s*pi/2,x=X+d*sin(a),z=Z-d*cos(a);
   if(!obstacle(x,z,.41)&&!occupied(x,z,.4,null)){
    X=x;Z=z;car=null;speed=0;pace=0;tell('À pied');status();save();return
   }
  }
  tell('Avance un peu pour ouvrir la portière')
 }
 save()
}
function recover(){
 let best=Infinity,spot=null;
 for(let i=0;i<links.length;i++){
  let x=nodes[i*2],z=nodes[i*2+1],d=hypot(x-X,z-Z);
  if(d>=best)continue;
  for(let [j] of links[i]){
   let a=Math.atan2(nodes[2*j]-x,z-nodes[2*j+1]);
   if(!blocked(x,z,a)){spot=[x,z,a];best=d;break}
  }
 }
 if(!spot)return;
 [X,Z,heading]=spot;playerLevel=centralCut(X,Z)?level(X,Z,5):groundY(X,Z);bearing=heading;speed=0;align();tell('Retour sur la chaussée');save()
}
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify({X,Z,heading,bearing,stage,mission,aim,level:playerLevel,car:car?.index,parked:parked.map(c=>[c.x,c.z,c.a])}))}catch{}
}
function load(){
 try{
 let a=JSON.parse(localStorage.getItem(saveKey));
 if(!a||!Number.isFinite(a.X)||a.parked.length!==parked.length)return;
 ({X,Z,heading,bearing,stage,mission}=a);car=parked[a.car]||null;playerLevel=level(X,Z,a.level??groundY(X,Z));
 a.parked.forEach(([x,z,b],j)=>Object.assign(parked[j],{x,z,a:b}));for(let p of parked)p.hidden=p!==car&&p.index!==0&&obstructedParking(p);navigate(a.aim)
 }catch{}
}
function reset(){
 roads.park.forEach(([x,z,a],i)=>Object.assign(parked[i],{x,z,a}));
 X=36.72;Z=43.7;heading=.35;bearing=.257;speed=stage=0;car=null;mission=false;camHigh=false;pitch=.218;
 playerLevel=groundY(X,Z);navigate(null);overlay('');save()
}
function actionTour(){
 mission=!mission;
 if(mission&&stage>=stops.length)stage=0;
 navigate(mission?stops[stage]:null);overlay('');tell(mission?'Circuit de Morges  ·  Suis le tracé jaune':'Balade libre');save()
}
// Manche tactile (src/tactile.js) : direction de -1 à 1, et force.
const manche={x:0,y:0,force:0};
function move(dt){
 let up=keys.has('z')||keys.has('w')||keys.has('arrowup'),down=keys.has('s')||keys.has('arrowdown'),
 left=keys.has('q')||keys.has('a')||keys.has('arrowleft'),right=keys.has('d')||keys.has('arrowright'),
 f=+up- +down,r=+right- +left,hand=keys.has(' '),spin=1-Math.exp(-dt*9);
 if(manche.x||manche.y){r=manche.x;f=-manche.y;if(car)f=abs(f)<.3?0:Math.sign(f)}
 if(car){
  let grade=(level(X+sin(heading),Z-cos(heading),playerLevel)-level(X-sin(heading),Z+cos(heading),playerLevel))/2;
  let spec=carSpecs(car),target=f>0?spec.max:f<0?-10:0;
  if(hand)target=0;
  let traction=hand?11:!f?3.8:f*speed<0?19:spec.accel;
  if(f&&Math.sign(speed)===f)speed-=clamp(grade,-.25,.25)*8.5*dt;
  speed+=clamp(target-speed,-traction*dt,traction*dt);
  speed=clamp(speed,-10,spec.max);
  corner+=(r-corner)*spin;
  let a=heading+corner*(hand?2.35:1.58)*Math.sign(speed)*min(1,abs(speed)/3.6)*dt;
  if(!blocked(X,Z,a))heading=a;
  // le retour de la vue derrière la voiture est réglé dans vue.js
 }else{
  let running=keys.has('shift')||hand||manche.force>.88;
  // Le personnage se tourne vers la direction demandée et avance devant lui ; la vue, elle, ne bouge pas.
  const cap=bearing+Math.atan2(r,f),face=f||r?max(.3,cos(cap-heading)):1;
  speed+=((f||r?(running?5.6:2.25*(manche.force?max(.45,manche.force):1))*face:0)-speed)*spin;
  if(f||r)heading=steer(heading,cap,1-Math.exp(-dt*(running?11:14)));
 }
 const a=heading;
 let dx=sin(a)*speed*dt,dz=-cos(a)*speed*dt;
 const fromX=X,fromZ=Z;
 const humanStop=abs(speed)>.025&&humanPathBlocked(X,Z,X+dx,Z+dz,playerLevel,car?1.65:.76);
 if(humanStop){speed=0;if(elapsed>collideTime){tell(car?'Une personne passe · le véhicule s’arrête':'Une personne est proche · fais un petit pas de côté');collideTime=elapsed+2.5}}
 else if(!blocked(X+dx,Z+dz,heading)){X+=dx;Z+=dz}
 else if(!car){
  if(!blocked(X+dx,Z,heading))X+=dx;
  if(!blocked(X,Z+dz,heading))Z+=dz
 }else{
  if(barriereAcces(X+dx,Z+dz,1.25)&&elapsed>collideTime){tell('Accès privé · reprends la voie publique');collideTime=elapsed+2}
  if(abs(speed)>5&&elapsed>collideTime){tell(TACTILE?'Obstacle  ·  Recule, ou ouvre la pause pour revenir sur la route':'Obstacle  ·  Recule avec S ou appuie sur R');collideTime=elapsed+3}
  speed=0
 }
 let ty=level(X,Z,playerLevel);
 if(abs(ty-playerLevel)>.35+abs(speed)*dt*.59){X=fromX;Z=fromZ;speed=0}else playerLevel=ty;
 align();if(car)autoDriveTick(car,hypot(X-fromX,Z-fromZ));
 legTime+=abs(speed)*dt*2.36;pace=min(1,abs(speed)*.222);
 if(aim&&hypot(X-aim[1],Z-aim[2])<10){
  if(mission){
   stage++;let done=stage>=stops.length;
   tell(done?'Circuit terminé !  ·  11 étapes':'✓  '+aim[0]);
   mission=!done;navigate(done?null:stops[stage])
  }else{navigate(null);tell('Destination atteinte')}
  save()
 }
}
function population(dt){
 let cars=Array(8).fill(0);focusAuto.visible=false;
 function show(c){
  // Traffic uses the road on the roof of the pedestrian underpass.
  const centralRoad=c.index===-1&&centralCut(c.x,c.z,5);
  const vehicleY=c===car?playerLevel:centralRoad?level(c.x,c.z,5):groundY(c.x,c.z);
  if(centralRoad&&vehicleY<3.7)return;
  if(c!==car&&hypot(c.x-X,c.z-Z)>(eco?65:142))return;
  if(c.index===0){focusAuto.visible=true;placeCar(focusAuto,c.x,c.z,c.a,vehicleY);return}
  let row=carPool[c.id],i=cars[c.id]++;
  if(!row[i]){row[i]=autos[c.id].clone();scene.add(row[i])}
  let g=row[i];g.visible=true;placeCar(g,c.x,c.z,c.a,vehicleY)
 }
 for(let c of parked)if(!c.hidden||c===car)show(c);
 for(let c of cruise){
  let {line:p,size:d}=c;
  let s=(c.s+dt*(7+c.id*.45))%d.at(-1),j=1;
  while(j<d.length-1&&d[j]<s)j++;
  let k=2*j,dx=p[k]-p[k-2],dz=p[k+1]-p[k-1],a=Math.atan2(dx,-dz),f=(s-d[j-1])/(d[j]-d[j-1]);
  let x=p[k-2]+dx*f+cos(a)*1.21,z=p[k-1]+dz*f+sin(a)*1.21;
  [x,z]=laneAtRefuge(x,z,dx,dz);
  if(c.x<9000&&(approachRed(x,z,dx,dz,elapsed)||stopAtWarnery(x,z,dx,dz,elapsed)||stopAtWarnery(x,z,dx,dz,elapsed,marcelinStop))){show(c);continue}
  const carY=centralCut(x,z,5)?level(x,z,5):groundY(x,z);
  if(hypot(x-X,z-Z)<(car?5:3)&&hypot(c.x-X,c.z-Z)>2.8){show(c);continue}
  if(c.x<9000&&humanPathBlocked(c.x,c.z,x,z,carY,1.75)){show(c);continue}
  c.a=steer(c.a,a,min(1,dt*9));c.x=x;c.z=z;c.s=s;
  if(!occupied(x,z,1)&&!obstacle(x,z,.8,0,centralCut(x,z,5)?5:groundY(x,z)))show(c)
 }
 carPool.forEach((row,j)=>{for(let k=cars[j];k<row.length;k++)row[k].visible=false});
 updatePedestrians(dt);
 hero.g.visible=!car;if(!car)hero.pose(X,Z,heading,legTime,pace)
}
function follow(dt){
 updateGalleryDoors(X,Z,dt);
 vueCamera(dt); // src/vue.js
 terrainView(X,Z);meadowView(X,Z);vigneView(X,Z);lighting(X,Z,playerLevel);surface.uniforms.time.value=elapsed;
 for(let b of renderBlocks){
  let {center,radius}=b.userData.bounds||b.geometry.boundingSphere;
  let dist=hypot(center.x-X,center.z-Z)-radius;
  b.visible=dist<(['Vitrine','Entrées','Numéros de rue'].includes(b.name)?(eco?55:132):b.material===leafMat?(eco?110:220):(eco?(cran>2?170:240):405));
  b.castShadow=dist<83&&!b.userData.noShadow;
  // Téléphone : un quartier quitté depuis longtemps rend sa place à la carte graphique ; il y revient si on y retourne.
  if(LEGER){if(b.visible)b.vuA=elapsed;else if(b.vuA!==undefined&&elapsed-b.vuA>20&&dist>320){b.geometry.dispose();b.vuA=undefined}}
 }

}
