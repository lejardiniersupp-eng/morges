// Repère de la façade historique. t vers Lausanne, d vers le lac.
// Quais et passage d'après le schéma CFF, décalés sur les axes de voies OSM.
// Les volées et l'intérieur du couloir sont des restitutions jouables.
const stationLocal=(x,z)=>[(x+207.7966-z-463.5261)*Math.SQRT1_2,(x+207.7966+z+463.5261)*Math.SQRT1_2];
const stationPoint=(t,d,y)=>[-207.7966+.70710678*(t+d),y,-463.5261+.70710678*(d-t)];
const stationDecks=[-21.6,-35.9,-50.45],slopeD=t=>(t-30)*.05;
// Platform polygons from the local OSM extract (ways 937982935–937982939).
// Keep the surveyed corners so the paving, raised kerbs and furniture share
// one footprint instead of the former decorative bus-bay zigzags.
const stationIslands=[
 {id:937982935,bench:true,p:[[-180.19,-454.25],[-179.25,-442.16],[-181.38,-440.5],[-182.47,-452.13],[-182.07,-452.46]]},
 {id:937982936,bench:true,p:[[-173.92,-459.72],[-173.04,-448.0],[-175.44,-445.89],[-176.19,-457.61],[-175.64,-458.09]]},
 {id:937982937,bench:true,p:[[-167.85,-465.56],[-166.76,-447.89],[-168.89,-445.72],[-170.13,-463.45],[-169.69,-463.96]]},
 {id:937982938,bench:true,p:[[-161.51,-471.76],[-160.42,-454.1],[-162.54,-451.92],[-163.78,-469.64],[-163.52,-469.86]]},
 {id:937982939,bench:false,p:[[-156.89,-473.98],[-155.63,-474.6],[-153.97,-474.3],[-152.99,-473.53],[-152.69,-471.79],[-153.58,-467.84],[-154.41,-462.61],[-156.95,-460.34],[-157.77,-472.43]]},
].map(island=>{
 const local=island.p.map(([x,z])=>stationLocal(x,z));
 // The four first outlines include a small fifth corner on their tapered tip;
 // their reference center is the mean of the four main corners. The fifth
 // island uses all its distinct polygon vertices.
 const corners=island.id<937982939?local.slice(0,4):local;
 const center=corners.reduce((sum,p)=>[sum[0]+p[0]/corners.length,sum[1]+p[1]/corners.length],[0,0]);
 return {...island,local,center};
});
function stationArea(x,z){
 if(x< -235||x> -150||z< -520||z> -418)return false;
 const [t,d]=stationLocal(x,z);return t>-3&&t<62&&d> -3&&d<43
}
function stationInside(x,z,y){
 if(x< -234||x> -175||z< -532||z> -464||y>7.1)return false;
 const [t,d]=stationLocal(x,z);return t>26.6&&t<33.2&&d<1&&d> -54
}
const stationRise=t=>6.63+3.75*clamp((t-33)/12,0,1);
function stationLevel(x,z,near){
 if(x< -269||x> -115||z> -448||z< -580)return null;
 let [t,d]=stationLocal(x,z),f=d-slopeD(t);
 if(near<8.45&&t>26.7&&t<33.2&&d<2&&d> -54)return 6.63;
 for(let n of stationDecks){
  if(abs(f-n)<1.63&&t>=33&&t<=45&&abs(near-stationRise(t))<.83)return stationRise(t);
  if(t>=-10&&t<81&&abs(f-n)<3.5&&near>9.3)return 10.38
 }
 return null
}
const stationProps=[];
function stationObstacle(x,z,r,y,base){
 if(x< -269||x> -115||z> -412||z< -580||y>4.55)return null;
 let [t,d]=stationLocal(x,z),f=d-slopeD(t);
 if(d>0&&d<44){
  if(r>.7&&t> -3&&t<61&&d<8.6)return true;
  if(t>35-r&&t<57+r&&d<.5+r)return true;
  for(let [u,v,a,b,h] of stationProps)if(y<h&&abs(t-u)<a+r&&abs(d-v)<b+r)return true
 }
 if(t>26&&t<34&&d>=.1&&d<3&&base<8)return abs(t-30)>3-r;
 if(d<.1&&d> -55&&t>25.8&&t<46&&base<9.42){
  if(r>.7)return true;
  if(abs(t-30)<3-r&&d> -53.35+r)return false;
  if(t>32&&stationDecks.some(n=>abs(f-n)<1.52-r)&&abs(stationRise(t)-base)<.85)return false;
  return true
 }
 if(d<=.1&&d> -19&&t>-.1&&t<58&&base<8.5)return true;
 if(f< -17&&f> -60&&t> -12&&t<83){
  if(r>.7)return true;
  for(let n of stationDecks){
   if(abs(f-n)>3.08-r||t<-9+r||t>79-r)continue;
   if(t>32.9-r&&t<45&&abs(f-n)<1.63+r){
    return abs(f-n)>1.52-r||abs(stationRise(t)-base)>.83
   }
   if(abs(f-n)<.2+r&&[-7,4,15,25,54,65,76].some(u=>abs(t-u)<.15+r))return true;
   return false
  }
  return true
 }
 return null
}
// Excavate only below the structures. Rendered track beds span the cut.
for(let x=-246;x< -156;x+=2)for(let z=-548;z< -452;z+=2){
 const [t,d]=stationLocal(x,z),k=(z+2280)/2*1961+(x+2060)/2;
 let f=d-slopeD(t),h=altitudes[k];
 if(t> -11&&t<82&&f<-19&&f> -56)h=min(h,987);
 if(t>24&&t<36&&d<2&&d> -57)h=min(h,651);
 if(t>=33&&t<48&&stationDecks.some(n=>abs(f-n)<4.3))h=min(h,stationRise(t)*100-80);
 altitudes[k]=Math.round(h)
}
function stationPaving(c,x,z,w,h){
 if(x> -118||x+w< -224||z> -398||z+h< -516)return;
 c.save();c.translate(-207.7966,-463.5261);c.rotate(-pi/4);
 c.fillStyle='#aba69d';c.fillRect(-2,0,63,9.4);
 c.fillStyle='#dfdacf';c.fillRect(-2,9.37,63,.16);
 c.fillStyle='#56565038';
 for(let t=-2;t<61;t+=1.5)c.fillRect(t,0,.027,9.36);
 for(let d=0;d<9;d+=1.2)c.fillRect(-2,d,63,.023);
 c.fillStyle='#f6f3e8';
 for(let t of [-.12,0,.12]){c.fillRect(0,7.6+t,55,.058);c.fillRect(30+t,0,.06,7.6)}
 c.fillStyle='#656567';c.fillRect(-2,17.7,53,23.3);
 // Five raised, tapered islands. Pale perimeter = curb; middle = grey paving.
 for(let island of stationIslands){
  c.beginPath();island.local.forEach(([t,d],i)=>i?c.lineTo(t,d):c.moveTo(t,d));c.closePath();
  c.fillStyle='#a8a69f';c.fill();c.lineWidth=.48;c.strokeStyle='#d8d5cb';c.stroke();
 }
 c.restore()
}
function historicalStation(){
 const pt=stationPoint,steel='#414849',metal='#989e99',concrete='#aaa89f',lamp='#fff5da',blue='#17345a';
 const bar=(a,b,d,y,h,col,w=.12)=>beam(pt(a,d,y),pt(b,d,y),w,h,col);
 const board=(msg,t,d,y,w,h,bg=blue,angle=pi/4)=>sign(msg,...pt(t,d,y),angle,w,h,bg);
 const prop=(t,d,w,l,h)=>stationProps.push([t,d,w/2,l/2,h]);
 // Transparent-looking shopfronts, individually framed glass, wood fascia.
 for(let [a,b,d] of [[0,27,.18],[33,35.4,.18],[38,57,.4]]){
  bar(a,b,d-.18,8.27,4.1,'#233339',.32);
  bar(a,b,d,10.95,1.8,'#ab6c47',.24);
  for(let j=0;j<12;j++)bar(a,b,d+.15,10.13+j*.139,.026,'#5b3a2a');
  for(let t=a;t<b-.5;t+=1.48){
   let u=min(t+1.4,b);
   bar(t,u,d+.04,8.06,2.91,t%4<2?'#385053':'#476064');
   bar(t,u,d+.04,9.75,.49,'#72878b');
   bar(t,t+.084,d+.15,8.21,3.88,metal);
   bar(t+.06,u,d+.125,9.51,.076,metal);
   bar(t,u,d+.13,6.78,.22,steel);
   bar(t,u,d+.12,7.63,.037,'#c7cec6');
   if(t>38||t<18){
    bar(t+.08,u,d+.15,7.44,.62,'#725845');
    bar(t+.08,u,d+.18,7.77,.055,lamp);
    bar(t+.19,u-.1,d+.15,9.26,.037,lamp)
   }
   if(t>38&&t<52)for(let i=0;i<4;i++)for(let k=0;k<3;k++){
    let s=t+.14+.29*i;
    bar(s,s+.245,d+.19,7.34+k*.38,.34,['#e6a64a','#c4d2cb','#42657a','#b05548'][(i+k)%4],.063);
    bar(s,s+.245,d+.23,7.42+k*.38,.042,'#fff4df',.035)
   }
  }
 }
 bar(35.35,38,.01,8.22,4.2,concrete,.37);
 bar(38,57,-3.27,10.07,.24,steel,7.8);
 for(let t of [38,57])beam(pt(t,-7,8.25),pt(t,.38,8.25),.16,4.1,steel);
 bar(-2,58,1.99,10.36,.18,steel,4.12);
 bar(-2,58,1.99,10.23,.088,'#b18461',3.82);
 for(let j=0;j<16;j++)bar(-2,58,.23+j*.239,10.17,.035,'#785336',.05);
 bar(-2,58,4.05,10.42,.3,'#323634',.14);
 for(let t of [-1,4,9,14,19,24,34.5,39.5,44.5,49.5,54.5]){
  pole(pt(t,3.41,6.23),4,.105,steel);prop(t,3.41,.12,.12,4);
  beam(pt(t,3.41,9.36),pt(t,.14,10.15),.104,.11,steel);
  beam(pt(t,0,10.06),pt(t,4,10.06),.13,.14,steel);
  bar(t+.23,t+2.31,2.19,10.08,.07,lamp,.19)
 }
 board('Morges',30,4.12,11.04,5.72,1.17);
 board('↑   Voies   1 – 5',30,4.14,9.83,4.13,.69);
 board('BILLETS',22.4,.63,9.76,2.98,.52);
 board('P R E S S E',47.1,.93,9.76,6,.61,'#266272');
 board('RESTAURATION',10,.62,9.72,6,.55,'#364b37');
 for(let t of [3.4,9.9,16.4]){
  pole(pt(t,4.7,6.4),2.74,.064,metal);
  bar(t-1.39,t+1.39,4.7,9.13,.16,'#e5dbbd',2.67);
  bar(t-.47,t+.47,4.7,7.41,.082,'#b38859',.97);
  prop(t,4.7,2.64,1.2,1.2);
  for(let a of [t-.91,t+.91]){
   bar(a-.35,a+.35,4.7,7.07,.1,steel,.61);
   pole(pt(a,4.7,6.48),.59,.13,metal)
  }
  bar(t-2.33,t+2.33,5.95,6.8,.57,'#855335',.53);
  prop(t,5.95,4.66,.53,1.2);
  for(let k=0;k<4;k++)bar(t-2.33,t+2.33,6.23,6.61+k*.14,.03,'#4f3a2b',.05);
  for(let k=0;k<16;k++)bar(t-2.34+k*.29,t-2+k*.29,5.95,7.22,.49+.14*sin(k*12.7),['#486334','#536d39','#5c743a'][k%3],.57)
 }
 for(let t of [21.6,22.63]){
  bar(t-.44,t+.44,.85,7.57,2.17,'#ac3332',.63);prop(t,.85,.93,.74,2.1);
  bar(t-.36,t+.36,1.19,7.92,.64,'#333b41');
  bar(t-.27,t+.27,1.27,7.94,.37,'#b9d7de');
  bar(t-.31,t+.31,1.21,7.25,.13,steel)
 }
 for(let t of [26.86,33.14])pole(pt(t,.37,6.5),3.8,.36,concrete);
 bar(27,33,-.04,9.82,1,'#615e56',.43);
 // Subway and platform access. Keep the 3D openings and collision volumes in sync.
 bar(27,33,-25.83,6.5,.26,'#bab6ab',55.54);
 bar(27,33,-26.7,9.4,.18,'#a6a399',53.6);
 bar(26.85,33.15,-53.5,7.98,2.95,'#918d84',.3);
 for(let t of [27,33]){
  let last=.15;
  for(let end of (t===27?[-53.44]:[-19.99,-34.29,-48.84,-53.44])){
   for(let [y,h,col] of [[7.94,2.85,'#c7c4b9'],[6.85,.42,'#666967'],[8.65,.16,'#50637a']])
    beam(pt(t,last,y),pt(t,end,y),.16,h,col);
   last=end-3.36
  }
 }
 for(let d=0;d> -53;d-=2.7){
  bar(27.19,32.81,d,6.636,.012,'#88877e',.029);
  for(let t of [28.19,31.81])beam(pt(t,d,9.24),pt(t,d-1.94,9.24),.14,.076,lamp)
 }
 for(let t of [29.91,30.04,30.17])beam(pt(t,1,6.65),pt(t,-51,6.65),.05,.025,'#f6edcf');
 board('Sortie   ↑   Centre',30,-2.8,8.87,4.1,.64,blue,pi*1.25).material.side=T.FrontSide;
 for(let [idx,n] of stationDecks.entries()){
  let p=(t,s,y)=>pt(t,n+s+slopeD(t),y),name=['1','2   3','4   5'][idx];
  board(name+'   →',30,n+2.36,8.84,3.1,.66).material.side=T.FrontSide;
  for(let [a,b,s,w] of [[-10,33,0,6.62],[33,45,-2.46,1.7],[33,45,2.46,1.7],[45,81,0,6.62]])
   beam(p(a,s,10.01),p(b,s,10.01),w,.74,'#acaaa2');
  for(let s of [-1,1]){
   beam(p(-10,s*2.96,10.4),p(81,s*2.96,10.4),.21,.03,'#fffcda');
   beam(p(33,s*1.61,8.37),p(45,s*1.61,8.37),.14,4.03,'#96968e');
   beam(p(33,s*1.53,7.63),p(45,s*1.53,11.38),.068,.074,metal);
   beam(p(33,s*1.61,11.4),p(45,s*1.61,11.4),.076,.083,steel);
   for(let t=33;t<=45;t+=1.5)pole(p(t,s*1.61,10.35),1.06,.065,steel)
  }
  beam(p(33,-1.61,11.4),p(33,1.61,11.4),.08,.08,steel);
  for(let i=0;i<30;i++){
   let t=33+i*.4;
   beam(p(t,0,stationRise(t+.4)-.115),p(t+.4,0,stationRise(t+.4)-.115),3.27,.23,'#afaba1')
  }
  for(let t of [-7,4,15,25,54,65,76]){
   pole(p(t,0,10.36),4.09,.21,steel);
   beam(p(t,-2.8,14.28),p(t,2.8,14.28),.22,.18,steel);
   if([4,54].includes(t))board('Morges',t,n+.23+slopeD(t),12.88,3.43,.82)
  }
  board(name,48,n+slopeD(48),13.17,2.31,1.06,blue,-pi/4)
 }
 for(let f of [-26.1,-31,-40.63,-45.5,-55.4])
  beam(pt(21,f+slopeD(21),9.6),pt(51,f+slopeD(51),9.6),3.7,.51,'#7e756a');
 // OSM platforms have raised, tapered kerbs. All props sit at the north ends,
 // outside bus.js footprints (local t/d clearance), with no roof or branding.
 for(let [i,island] of stationIslands.entries()){
  // Offsets start at each OSM polygon's four-corner center. They move props
  // toward the north tip of the island, clear of both bus.js vehicle envelopes.
  const [dt,dd]=[[.93,-1.08],[2.64,-3.02],[4.71,-5.42],[4.84,-5.52],[.97,-1.15]][i];
  const t=island.center[0]+dt,d=island.center[1]+dd;
  const at=(u,v,up=0)=>{const [x,,z]=pt(u,v,0);return pt(u,v,groundY(x,z)+up)};
  const outline=island.local;
  for(let j=0;j<outline.length;j++){
   const a=outline[j],b=outline[(j+1)%outline.length];
   beam(at(a[0],a[1],.04),at(b[0],b[1],.04),.34,.19,'#d3d0c6');
  }
  // Forked Y luminaire, with narrow metal bands on the stem.
  const lampT=t+1.12,lampD=d-1.12;
  pole(at(lampT,lampD,.12),3.05,.13,steel);prop(lampT,lampD,.16,.16,3.1);
  for(let y of [.62,1.34,2.06])beam(at(lampT-.15,lampD,y),at(lampT+.15,lampD,y),.2,.075,'#b9b9b0');
  for(let side of [-1,1]){
   beam(at(lampT,lampD,2.93),at(lampT+side*.69,lampD-.22,3.65),.105,.105,steel);
   beam(at(lampT+side*.69,lampD-.22,3.65),at(lampT+side*.98,lampD-.31,3.65),.25,.095,'#ddd9ca');
  }
  // Low clipped trees on the middle and last islands, away from the two buses.
  if(i===2||i===3||i===4){
   const treeT=i===4?t+.74:t+.26,treeD=i===4?d-.7:d-.82;
   pole(at(treeT,treeD,.1),1.36,.15,'#70583e');prop(treeT,treeD,.48,.48,1.5);
   for(let k=0;k<3;k++)beam(at(treeT-.38+k*.11,treeD,1.02+k*.2),at(treeT+.38-k*.11,treeD,1.02+k*.2),.74-k*.11,.3,['#526b43','#5d7549','#506941'][k]);
  }
  // Low slatted bench on the four platforms tagged bench=yes.
  if(island.bench){
   const bx=t-.94,bd=d+.94;
   for(let k=0;k<3;k++)beam(at(bx-.65+k*.092,bd+.65+k*.092,.55),at(bx+.65+k*.092,bd-.65+k*.092,.55),.119,.061,['#77583f','#896848','#70543d'][k]);
   for(let s of [-.8,.8]){
    const side=s*.46;
    pole(at(bx+side+.08,bd-side+.08,.09),.45,.087,steel);
    beam(at(bx+side-.12,bd-side-.12,.15),at(bx+side+.12,bd-side+.12,.15),.07,.07,steel);
   }
   prop(bx,bd,.94,.94,.62);
  }
  // Two unlettered timetable frames: bordeaux surround, off-white face.
  if(i===0||i===2){
   const ft=t+.04,fd=d-.06;
   for(let s of [-.27,.27])pole(at(ft+s,fd,.12),2.28,.068,steel);prop(ft,fd,.72,.17,2.5);
   beam(at(ft-.39,fd,2.17),at(ft+.39,fd,2.17),.13,.77,'#7d2637');
   beam(at(ft-.31,fd-.075,2.17),at(ft+.31,fd-.075,2.17),.045,.62,'#f2efe5');
   beam(at(ft-.24,fd-.108,2.34),at(ft+.24,fd-.108,2.34),.035,.025,'#a39f96');
   for(let row=0;row<3;row++)beam(at(ft-.24,fd-.108,2.18-row*.13),at(ft+.24,fd-.108,2.18-row*.13),.025,.02,'#a39f96');
  }
 }
}
