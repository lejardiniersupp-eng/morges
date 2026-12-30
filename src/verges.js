// World-height guard rails. Local walking routes pass underneath the A1 deck.
const vergeGrid=new Map(),shelterSpots=[];
function addVerge(a,b,r,h){
 const length=hypot(b[0]-a[0],b[2]-a[2]),n=max(1,Math.ceil(length/6));
 for(let j=0;j<n;j++){
  let at=t=>a.map((v,i)=>v+(b[i]-v)*t/n),p=at(j),q=at(j+1);
  const part={a:[p[0],p[2]],b:[q[0],q[2]],low:min(p[1],q[1])-.47,top:max(p[1],q[1])+h,r};
  for(let ix=Math.floor((min(p[0],q[0])-2)/12);ix<=Math.floor((max(p[0],q[0])+2)/12);ix++)
  for(let iz=Math.floor((min(p[2],q[2])-2)/12);iz<=Math.floor((max(p[2],q[2])+2)/12);iz++){
   let key=ix*10000+iz;
   if(!vergeGrid.has(key))vergeGrid.set(key,[]);
   vergeGrid.get(key).push(part)
  }
 }
}
function vergeBlocked(x,z,r,base,y){
 const parts=vergeGrid.get(Math.floor(x/12)*10000+Math.floor(z/12));
 if(parts)for(let s of parts)if(base+y>=s.low&&base+y<s.top&&gardenSegDist2(x,z,s.a,s.b)<(r+s.r)**2)return true;
 return false
}
function guardHeight(x,z){
 let h=groundY(x,z);
 for(let d of decks)if(d.kind==='a1'){
  let [t,s]=d.local(x,z),gap=max(-t,t-d.len,0);
  if(gap<13&&abs(s)<7.2)h=max(h,h+(d.point(clamp(t,0,d.len),0)[1]-h)*(1-gap/13))
 }
 return h
}
function westPortals(){
 for(let [i,q] of westCuts.entries()){
  const {pt:p,w}=q;
  for(let s of [-w,w]){
   const t0=-14.45-s*.2,t1=11.84-s*.2;
   beam(p(t0,s,1.98),p(t1,s,1.98),.38,4.74,'#98958e');
   for(let t=t0;t<t1-.1;t+=1.6)beam(p(t,s,1.98),p(t+.04,s,1.98),.404,4.66,'#807f7b');
   addVerge(p(t0,s),p(t1,s),.19,4.42);
   for(let t of [t0,t1]){
    const outer=s*1.9;
    beam(p(t,s,1.87),p(t,outer,1.87),.33,4.65,'#98968f');
    addVerge(p(t,s),p(t,outer),.16,4.2)
   }
  }
  const curb=-w+(i?1.06:.89);
  for(let t=-22;t<21;t+=1){
   const blend=clamp((22-abs(t))/4,0,1);
   beam(p(t,curb,.015),p(t+1,curb,.015),i?1.75:1.46,.22*blend,'#a09d96');
   beam(p(t,curb+.70,.038),p(t+1,curb+.70,.038),.14,.216*blend,'#c8c5b8')
  }
  for(let t=-11;t<12;t+=3.2)beam(p(t,-w+1,3.67),p(t+.91,-w+1,3.67),.19,.073,'#fff2c9');
  if(!i){
   const [x,y,z]=p(-16,w+.34);
   pole([x,y,z],2.32,.068,'#626765');sign('↓ ↑',x,y+2,z,Math.atan2(-q.u,-q.v),.66,.69)
  }
 }
}
function roadsideProtection(){
 for(let line of verges.guards){
  for(let j=1;j<line.length;j++){
   let [x,z]=line[j-1],[u,v]=line[j],a=guardHeight(x,z),b=guardHeight(u,v);
   const from=h=>[x,a+h,z],to=h=>[u,b+h,v];
   pole(from(-.14),.91,.092,'#515b60');
   beam(from(.59),to(.59),.105,.255,'#849098');
   for(let h of [.49,.695])beam(from(h),to(h),.158,.042,'#b5c0c4');
   if(j%5===1){
    pole(from(.66),.33,.09,'#e7e6df');pole(from(.83),.095,.102,'#343a42')
   }
   addVerge(from(0),to(0),.105,.78)
  }
 }
 const glass=[];
 for(let d of decks)if(d.kind==='a1'){
  const end=d.len;
  for(let side of [-1,1]){
   const point=(t,h)=>d.point(t,side*(d.w*.5-.13),h);
   const outer=(d.index===4&&side===-1)||((d.index===19||d.index===20)&&side===1);
   addVerge(point(0,0),point(end,0),.16,outer?2.62:1.17);
   if(!outer)continue;
   // OFROU confirms acoustic screens at the station. Dimensions and tint inferred.
   const n=Math.ceil(end/3.1);
   for(let j=0;j<n;j++){
    const t=end*j/n,u=end*(j+1)/n;
    pole(point(t,.22),2.41,.11,'#424e50');
    beam(point(t,2.6),point(u,2.6),.105,.11,'#78837f');
    for(let p of [point(t,.23),point(u,.23),point(u,2.57),point(t,.23),point(u,2.57),point(t,2.57)])glass.push(...p)
   }
  }
  for(let s=1.1;s<end;s+=6.4)beam(d.point(s,0,.015),d.point(min(end,s+3),0,.015),.13,.018,'#eceae2')
 }
 if(glass.length){
  let mesh=displayBlock(buffer({p:glass}),new T.MeshStandardMaterial({color:0x708989,opacity:.56,transparent:true,side:T.DoubleSide,roughness:.34,depthWrite:false}));
  mesh.castShadow=false
 }
}
westPortals();roadsideProtection();
// The paved refuge between the two halves of the crossing, OSM way 1548227807.
{
 const a=[-202.01,-423.6],b=[-197.69,-428.42],pt=(p,t,h)=>[p[0]+.744*t,groundY(p[0]+.744*t,p[1]+.668*t)+h,p[1]+.668*t];
 beam(pt(a,0,.006),pt(b,0,.006),4.05,.064,'#aaa79e');
 for(let end of [a,b]){
  for(let s of [-1,1])beam(pt(end,s*2,.048),pt(end,s*3.18,.048),.13,.096,'#d2d1c9')
 }
}
// Give private entries a visible boundary and an advance warning instead of an invisible stop.
for(let [x,z,a] of privateThresholds){
 if(stationArea(x,z)||westLane(x,z))continue;
 const at=(l,h)=>[x-l*sin(a),groundY(x,z)+h,z+l*cos(a)];
 // Barrière levante : pied, contrepoids, lisse rouge et blanche en travers de l'entrée, petit panneau d'interdiction.
 const d=DEMI_BARRIERE;
 pole(at(d+.12,-.06),1.02,.085,'#5b6264');
 beam(at(d+.62,.93),at(d+.02,.93),.12,.2,'#3f4648');
 for(let i=0;i<8;i++)beam(at(d-i*d*.25,.94),at(d-(i+1)*d*.25,.94),.055,.1,i%2?'#ece8e2':'#b3382f');
 pole(at(-d-.06,-.06),.95,.05,'#5b6264');
 beam(at(.32,.78),at(-.32,.78),.03,.5,'#a7362f');
 beam(at(.24,.78),at(-.24,.78),.042,.1,'#ece8e2')
}
for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
