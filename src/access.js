// Local OSM footways and access restrictions. Keep the data separate from signs.
// Associate a crossing only when we can establish a nearby street direction.
const inPlay=([x,z])=>x>=-2028&&x<=1640&&z>=-2120&&z<=1180;
const pavementLines=footways.walk.filter(p=>p.some(inPlay)).concat(verges.stationWalk);
const lanesPrivate=footways.private.filter(p=>p.some(inPlay));
const passagePoints=[];
const publicAxes=city.ways.filter(([k])=>['minor','primary','tertiary','secondary','busway'].includes(k));
function nearestAxis(x,z,range,axes=publicAxes){
 let result=null;
 for(let axis of axes){
  let [k,w,p]=axis,[l,t,r,b]=axis.bounds;
  if(x<l-range||x>r+range||z<t-range||z>b+range)continue;
  for(let j=2;j<p.length;j+=2){
   let a=p[j-2],b=p[j-1],u=p[j]-a,v=p[j+1]-b,s=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);
   let dist=hypot(x-a-s*u,z-b-s*v);
   if(dist<range){range=dist;result={x:a+s*u,z:b+s*v,a:Math.atan2(v,u),w,dist}}
  }
 }
 return result
}
for(const [source,[x,z,a,width]] of verges.zebra.entries()){
 const match=nearestAxis(x,z,width?4:1.7);
 if(!match||passagePoints.some(p=>hypot(p.x-x,p.z-z)<1.8&&abs(sin(p.a-a))<.28))continue;
 if(!width&&abs(sin(a-match.a))>.48)continue;
 // The road at 27 rue de la Gare has two unequal halves, separated by a refuge.
 const paderewski=hypot(x+1250.2,z-437.83)<.62;
 const count=paderewski?9:hypot(x+203.79,z+421.71)<.6?5:hypot(x+195.45,z+430.97)<.6?7:0;
 // w933302718 crosses at a skew. Its eastern endpoint clears the building corner.
 passagePoints.push({source,x,z,a:source===99?Math.atan2(2.99,14.71)-pi/2:a,w:paderewski?9.2:width||match.w,count})
}
const privateCells=new Map(),privateThresholds=[];
for(let line of lanesPrivate){
 let starts=[];
 for(let j=1;j<line.length;j++){
  let a=line[j-1],b=line[j],d=hypot(a[0]-b[0],a[1]-b[1]),count=Math.ceil(d/.67);
  for(let i=0;i<count;i++){
   let t=(i+.5)/count,x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]);
   if(!inPlay([x,z]))continue;
   // Le tracé privé du parking se termine au milieu du 77. Le seuil
   // doit rester à l'intérieur du parking, derrière le trottoir.
   const tx=x+8.3,tz=z+297.74;
   if(abs(tx*cos(.5927)+tz*sin(.5927))<2.6&&abs(tz*cos(.5927)-tx*sin(.5927))<5.22)continue;
   const road=nearestAxis(x,z,8);
   if(road&&road.dist<road.w*.5+1.35)continue;
   let key=Math.floor(x/10)*10000+Math.floor(z/10);
   if(!privateCells.has(key))privateCells.set(key,[]);
   privateCells.get(key).push([x,z]);starts.push([x,z,Math.atan2(b[1]-a[1],b[0]-a[0])])
  }
 }
 // Au sud du 207, l'axe cadastral privé se termine sur une ligne
 // discontinue. Aucun bras sur les vues 2020, 2023 et 2026.
 // Conserver la restriction de guidage et le seuil à l'autre extrémité.
 if(starts.length>5)for(const seuil of [starts[0],starts.at(-1)]){
  if(hypot(seuil[0]+862.9,seuil[1]-358.7)>.8)privateThresholds.push(seuil)
 }
}
// Seule la barrière dessinée à l'entrée arrête un véhicule. À pied le chemin reste praticable :
// restrictedAccess() ne sert plus qu'au GPS, au stationnement et au mobilier, jamais à bloquer le joueur.
const DEMI_BARRIERE=2.05;
function barriereAcces(x,z,r){
 if(r<=.7)return false;
 for(const [u,v,a] of privateThresholds){
  const dx=x-u,dz=z-v;if(abs(dx)>5||abs(dz)>5)continue;
  if(stationArea(u,v)||westLane(u,v))continue;
  if(abs(dx*cos(a)+dz*sin(a))<r+.05&&abs(dz*cos(a)-dx*sin(a))<DEMI_BARRIERE+r*.4)return true
 }
 return false
}
function restrictedAccess(x,z,r){
 // Historical plaza, kept open on foot. The no-access line at 8.5 m
 // parallels the station front and denotes a service drive.
 if(stationArea(x,z)){let [t,d]=stationLocal(x,z);
  if(r<.7&&d>0&&d<12&&t>4&&t<42)return false
 }
 let gx=Math.floor(x/10),gz=Math.floor(z/10);
 for(let i=gx-1;i<=gx+1;i++)for(let j=gz-1;j<=gz+1;j++){
  let pts=privateCells.get(i*10000+j);if(!pts)continue;
  for(let [a,b] of pts)if((a-x)**2+(b-z)**2<(.64+r)**2)return true
 }
 return false
}
function sidewalkPaint(c,x,z,w,h,detail){
 const nearby=(u,v)=>u>x-8&&u<x+w+8&&v>z-8&&v<z+h+8;
 if(x<-1528&&x+w>-1597&&z<22&&z+h> -14){
  for(let p of [[[-1595,8],[-1584,6.25],[-1574,5.21],[-1556,7.6],[-1530,19.8]],[[-1578,-11.5],[-1560,-3.7],[-1531,9.9]]]){
   c.beginPath();for(let [u,v] of p)c.lineTo(u,v);
   c.lineWidth=2.18;c.strokeStyle='#d7d0c2';c.stroke();c.lineWidth=1.94;c.strokeStyle='#9d9d98';c.stroke()
  }
 }
 for(let p of pavementLines){
  if(!p.some(([u,v])=>nearby(u,v))&&!p.some(([u,v],j)=>j&&min(u,p[j-1][0])<x+w&&max(u,p[j-1][0])>x&&min(v,p[j-1][1])<z+h&&max(v,p[j-1][1])>z))continue;
  c.beginPath();for(let [u,v] of p)c.lineTo(u,v);
  for(let [size,color] of [[2.04,'#8e8a80'],[1.89,'#e5ded4'],[1.61,'#bcb7ad']]){
   c.strokeStyle=color;c.lineWidth=size;c.stroke()
  }
 }
}
function gareBusLane(x,z,buffer=0){
 if(x< -194||x> -135||z< -420||z> -355)return false;
 const t=.646*(x+176.35)+.763*(z+403.09),d=-.763*(x+176.35)+.646*(z+403.09);
 return t>=-9&&t<43&&d> -7.08+t*.016-buffer&&d<min(9.09,8.34+t*.106)-max(0,t-12)*.023+buffer
}
function streetMarkings(c,x,z,w,h,detail){
 if(detail)lonayMarkings(c,x,z,w,h);
 gareLanes(c,x,z,w,h,detail);
 if(detail){gareJunction(c,x,z,w,h);warneryMarkings(c,x,z,w,h);chanelMarkings(c,x,z,w,h)}
 const nearby=(u,v)=>u>x-8&&u<x+w+8&&v>z-8&&v<z+h+8;
 if(nearby(-1572.7,-1.78)){
  // Lowered kerbs at both ends of way 1318471364.
  c.save();c.translate(-1572.685,-1.775);c.rotate(.341);
  c.beginPath();c.moveTo(-6.4,-2.02);c.lineTo(1.96,-.94);c.lineTo(4.68,-.22);c.lineTo(1.96,.95);c.lineTo(-6.4,2.15);c.closePath();
  c.fillStyle='#a49c8f';c.fill();c.strokeStyle='#e1ddcb';c.lineWidth=.18;c.stroke();
  c.fillStyle='#b5b0a6';c.fillRect(-2,-.89,4,1.78);
  c.restore()
 }
 // A restriction in map data is not evidence of a painted physical gate.
}
