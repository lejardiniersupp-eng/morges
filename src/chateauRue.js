// Rue du Château beside Parc du Château; local coordinates are metres in studio space.
// The OSM fence run is split around the gate and the marked crossing approach.
const chateauFenceRuns=[
 [[50.51,-33.28],[42.4,-40.45],[34.3,-47.62],[30.55,-50.92],[29.50,-51.85]],
 [[27.90,-53.20],[24.91,-55.76],[18.35,-61.30],[11.80,-66.89],[8.95,-66.86]]
];
const chateauStone='#5d554c',chateauStoneCap='#c8beb0',chateauIron='#171a1d',chateauWhite='#eee9dc';
function chateauAtLine(a,b,t,offset=0){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz)||1,nx=-dz/len,nz=dx/len;
 return [a[0]+dx*t+nx*offset,a[1]+dz*t+nz*offset,nx,nz]
}
function chateauFenceSegment(a,b){
 const len=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(len/1.35));
 for(let j=0;j<n;j++){
  const t0=j/n,t1=(j+1)/n,[x,z,nx,nz]=chateauAtLine(a,b,t0),[u,v]=chateauAtLine(a,b,t1),y=groundY(x,z),yb=groundY(u,v);
  beam([x,y+.34,z],[u,yb+.34,v],.42,.68,chateauStone);
  beam([x,y+.73,z],[u,yb+.73,v],.50,.10,chateauStoneCap);
  addVerge([x,y,z],[u,yb,v],.25,2.2);
 }
 // Forged iron uprights, two continuous rails and short spear points.
 const bars=Math.ceil(len/.255),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len,nx=-dz,nz=dx;
 for(let i=0;i<=bars;i++){
  const t=i/bars,x=a[0]+dx*len*t,z=a[1]+dz*len*t,y=groundY(x,z);
  beam([x-nx*.018,y+.71,z-nz*.018],[x+nx*.018,y+.71,z+nz*.018],.035,1.25,chateauIron);
  const h=y+1.96;
  face([x-nx*.047,h,z-nz*.047],[x+nx*.047,h,z+nz*.047],[x,h+.15,z],[x,h+.15,z],chateauIron);
  if(i%8===0){
   pole([x,y+.68,z],1.38,.075,chateauIron);
   beam([x-nx*.06,y+1.03,z-nz*.06],[x+nx*.06,y+1.03,z+nz*.06],.055,.065,chateauWhite)
  }
 }
 for(let h of [1.02,1.84]){
  const y0=groundY(a[0],a[1])+h,y1=groundY(b[0],b[1])+h;
  beam([a[0],y0,a[1]],[b[0],y1,b[1]],.065,.075,chateauIron)
 }
}
for(const run of chateauFenceRuns)for(let i=1;i<run.length;i++)chateauFenceSegment(run[i-1],run[i]);
// Keep the mapped gateway traversable in collision, even if its source fence is continuous.
const chateauGatePoint=[28.8,-52.46];
if(typeof gardenLineGrid!=='undefined')for(const [key,list] of gardenLineGrid){
 const keep=list.filter(s=>!(s.kind==='fence'&&gardenSegDist2(chateauGatePoint[0],chateauGatePoint[1],s.a,s.b)<1.65**2));
 if(keep.length!==list.length){if(keep.length)gardenLineGrid.set(key,keep);else gardenLineGrid.delete(key)}
}

// Cut-stone square piers and caps flank the open park gate, with a few lighter piers on the wall.
const chateauPiers=[[29.50,-51.85],[27.90,-53.20],[50.51,-33.28],[30.55,-50.92],[24.91,-55.76],[11.80,-66.89]];
for(let [x,z] of chateauPiers){
 const y=groundY(x,z);
 pole([x,y,z],2.14,.60,chateauStoneCap);
 beam([x-.38,y+2.18,z],[x+.38,y+2.18,z],.72,.20,chateauStoneCap);
 beam([x-.25,y+.54,z],[x+.25,y+.54,z],.64,.09,'#9c958b');
 addVerge([x,y,z],[x+.025,y,z+.02],.36,2.5)
}
// Small gate leaves rest parked against the piers, leaving the OSM foot route clear.
{
 const leaves=[
  [[29.48,-51.87],[29.25,-51.98]],[[27.92,-53.18],[28.13,-53.06]]
 ];
 for(const [a,b] of leaves){
  const ya=groundY(a[0],a[1])+.77,yb=groundY(b[0],b[1])+.77;
  beam([a[0],ya,a[1]],[b[0],yb,b[1]],.055,1.24,chateauIron);
  for(let k=0;k<5;k++){
   const t=k/4,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   beam([x-.018,groundY(x,z)+.78,z-.018],[x+.018,groundY(x,z)+.78,z+.018],.035,1.12,chateauIron)
  }
  beam([a[0],ya+1.12,a[1]],[b[0],yb+1.12,b[1]],.06,.07,chateauIron)
 }
}

// White diagonal stall dividers on the opposite side, starting beyond the zebra crossing.
const chateauParkingAxis=[[31.4,-54.9],[47.5,-41.0],[55.3,-35.6]],chateauParkingCum=[0];
for(let i=1;i<chateauParkingAxis.length;i++)chateauParkingCum.push(chateauParkingCum.at(-1)+hypot(chateauParkingAxis[i][0]-chateauParkingAxis[i-1][0],chateauParkingAxis[i][1]-chateauParkingAxis[i-1][1]));
function chateauRoadPoint(s,offset){
 s=clamp(s,0,chateauParkingCum.at(-1));let i=1;while(i<chateauParkingAxis.length-1&&s>chateauParkingCum[i])i++;
 const a=chateauParkingAxis[i-1],b=chateauParkingAxis[i],len=chateauParkingCum[i]-chateauParkingCum[i-1],t=(s-chateauParkingCum[i-1])/len,dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len,nx=dz,nz=-dx;
 const x=a[0]+(b[0]-a[0])*t+nx*offset,z=a[1]+(b[1]-a[1])*t+nz*offset;return [x,groundY(x,z)+.035,z]
}
for(let s of [4.7,8.35,12,15.65])beam(chateauRoadPoint(s,2.95),chateauRoadPoint(s+2.35,6.65),.075,.025,chateauWhite);

for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
