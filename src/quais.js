// Frames follow the surveyed facade edges, including the sloping lakefront.
function elevationFrame(x,z,u,v,side=1){
 let w=hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w;
 const y=groundY((x+u)/2-side*b*.52,(z+v)/2+side*a*.52);
 const pt=(t,d,h)=>[(x+u)*.5+a*t-b*d*side,y+h,(z+v)*.5+b*t+a*d*side];
 const strip=(t,d,h,l,r,s,col)=>beam(pt(t-l/2,d,h),pt(t+l/2,d,h),r,s,col);
 const ring=(t,d,h,rad,col,stroke,fill,n=36)=>{
  for(let i=0;i<n;i++){
   const p=q=>pt(t+cos(q*tau/n)*rad,d,h+sin(q*tau/n)*rad);
   if(fill)face(pt(t,d,h),p(i),p(i+1),pt(t,d,h),fill);
   beam(p(i),p(i+1),stroke,stroke,col)
  }
 };
 return {pt,strip,ring,w,y}
}
function quayside(){
 const {pt,strip,ring,w,y}=elevationFrame(161.45,-118.06,169.64,-125.71);
 const ivory='#fffaf2',red='#c22024',stone='#bdb2a0',metal='#483d33';
 const h=387.49-372-y;
 strip(0,.061,(h-.5)*.5,w+.02,.12,h+.5,ivory);
 strip(0,.156,1.44,w+.09,.12,3.68,stone);
 strip(0,.18,3.19,w+.5,.46,.32,'#eae1d3');
 strip(0,.19,h-.73,w+.4,.46,.18,stone);
 strip(0,.16,h-1.14,w+.3,.33,.26,ivory);
 strip(0,.28,h-.08,w+.58,.65,.32,'#755948');
 for(let t of [-w/2+.22,w/2-.22])for(let j=0;j<24;j++)strip(t,.14,3.5+j*.374,j%2?.59:.42,.17,.35,'#e8ddcd');
 for(let t of [-3.42,0,3.42]){
  strip(t,.23,1.46,2.99,.07,2.79,'#30414a');
  for(let a of [-1.34,-.46,.46,1.34])strip(t+a,.29,1.44,.078,.084,2.84,metal);
  strip(t,.34,2.46,2.91,.1,.08,metal);
  for(let j=0;j<2;j++){
   let q=5.19+j*3.61;
   strip(t,.175,q,1.74,.15,2.49,'#d4cbbb');strip(t,.27,q,1.47,.07,2.27,'#374852');
   for(let b of [-.69,0,.69])strip(t+b,.32,q,.059,.06,2.22,ivory);
   for(let b of [-.27,.45])strip(t,.32,q+b,1.39,.06,.052,ivory);
   strip(t,.29,q-1.2,1.91,.52,.135,'#e6dfd0');
   for(let s of [-1,1]){
    strip(t+s*1.13,.23,q,.57,.13,2.26,red);
    for(let k=-9;k<10;k++)strip(t+s*1.13,.304,q+k*.107,.493,.026,.021,'#962322')
   }
   strip(t,.52,q-.54,1.54,.068,.071,metal);
   for(let k=-5;k<=5;k++)strip(t+.136*k,.52,q-.86,.029,.029,.61,metal)
  }
  strip(t,.15,h-.45,1.03,.22,.5,'#5b483d')
 }
 for(let j=0;j<5;j++){
  let z=.49+j*.49;
  strip(0,z,2.99-j*.118,w+.08,.54,.073,'#eee1ce')
 }
 strip(0,2.7,2.35,w+.08,.09,.31,'#e4d6bf');
 for(let t of [-5.4,-1.74,1.74,5.4])beam(pt(t,.23,1.88),pt(t,2.7,2.52),.059,.063,metal);
 for(let t of [-1.72,1.72]){beam(pt(t,.23,5.3),pt(t,1.94,7.39),.052,.052,'#a3967d');face(pt(t,1.91,7.36),pt(t,1.86,6.12),pt(t-.33,1.4,5.31),pt(t-.25,1.37,6.65),red)}
}
function sacredFront(simple){
 const {pt,strip,ring,w,y}=simple?elevationFrame(.81,-329.77,7.06,-341.31,-1):elevationFrame(218.76,-267.38,225.60,-279.12,-1);
 const stone=simple?'#a49584':'#b8ad97',fill=simple?'#efe2cf':'#f5f1ea',door='#63422e',glass='#253745',line='#d0c5a6';
 let h=(simple?383.9:386.76)-372-y,peak=(simple?390:393)-372-y;
 strip(0,.205,(h-1)*.5,w-.17,.16,h+1,fill);
 face(pt(-w/2+.11,.29,h-.02),pt(w/2-.11,.29,h-.02),pt(0,.29,peak-.36),pt(0,.29,peak-.36),fill);
 strip(0,.36,.29,w-.13,.18,.73,stone);
 const pointed=(x,z,r,base,height,c)=>{
  strip(x,.398+z,(base+height)/2,2*r,.08,height-base,c);
  for(let s of [-1,1]){
   let top=pt(x,.45+z,height+r*1.29),q=pt(x+s*r,.45+z,height);
   face(pt(x,.45+z,height-.08),q,top,top,c);
   beam(q,top,.18,.18,stone);
   strip(x+s*r,.45+z,(height+base)/2,.19,.21,height-base,stone)
  }
 };
 pointed(0,0,1.64,-.4,3.56,door);
 for(let k=-6;k<=6;k++)strip(k*.22,.47,1.67,.025,.046,3.59,'#3d281e');
 for(let k of [.26,1.69,3.23])strip(0,.48,k,3.01,.095,.14,'#422e23');
 if(simple){
  for(let s of [-1,1]){
   pole(pt(s*2.04,2.39,-.16),3.66,.15,'#766452');
   face(pt(s*2.31,.24,3.42),pt(s*2.31,2.74,3.42),pt(0,2.74,4.69),pt(0,.24,4.69),'#766253');
   beam(pt(0,2.74,4.69),pt(s*2.31,2.74,3.42),.18,.18,stone)
  }
  ring(0,.42,7.01,.94,stone,.17,glass);
  return
 }
 strip(0,.33,4.18,w-.12,.27,.38,stone);
 for(let s of [-1,1]){
  strip(s*(w/2-.44),.31,h/2,.53,.36,h,stone);
  for(let dx of [-.46,.46])pointed(3.94*s+dx,0,.368,4.41,9.05,glass);
  beam(pt(0,.48,6.72),pt(s*2.04,.48,3.58),.22,.18,stone);
  strip(2.04*s,.45,1.73,.38,.37,3.89,stone)
 }
 ring(0,.47,10.29,1.94,stone,.26,glass);
 ring(0,.5,10.29,1.65,line,.096);
 for(let j=0;j<12;j++){
  let a=j*tau/12;
  beam(pt(0,.56,10.29),pt(1.66*cos(a),.56,10.29+1.66*sin(a)),.085,.09,stone);
  ring(1.24*cos(a+pi/12),.56,10.29+1.24*sin(a+pi/12),.29,line,.061,null,12)
 }
 ring(0,.59,10.29,.42,line,.121,'#704039');
 strip(0,.49,7.14,.12,.11,1.32,stone);strip(0,.49,7.43,.87,.12,.11,stone)
}
function lakeTerrace(){
 const {pt}=elevationFrame(248.34,-218.68,254.86,-223.2);
 const tMin=-8.25,tMax=8.25,dMin=.38,dMax=5.35;
 const surface=(t,d,h=0)=>{const [x,,z]=pt(t,d,0);return [x,groundY(x,z)+h,z]};
 const localBeam=(a,b,width,height,color)=>beam(surface(a[0],a[1],a[2]||0),surface(b[0],b[1],b[2]||0),width,height,color);

 // Fine light limestone slabs. Height eases to the existing grade at every
 // edge, so the patio is distinct from the promenade without a sharp lip.
 const stoneTile=canvas(256),sc=stoneTile.getContext('2d');sc.fillStyle='#d8d5ca';sc.fillRect(0,0,256,256);
 let stoneSeed=68321;const stoneRand=()=>((stoneSeed=stoneSeed*16807%2147483647)/2147483647);
 for(let i=0;i<90;i++){
  const x=stoneRand()*256,z=stoneRand()*256,r=2+stoneRand()*12;
  sc.fillStyle=stoneRand()>.5?'rgba(255,255,248,.11)':'rgba(91,88,81,.055)';
  sc.beginPath();sc.ellipse(x,z,r*1.8,r,stoneRand()*3,0,tau);sc.fill();
 }
 for(let q=0;q<=256;q+=64){
  sc.strokeStyle='rgba(96,93,86,.27)';sc.lineWidth=1.1;sc.beginPath();sc.moveTo(q,0);sc.lineTo(q,256);sc.moveTo(0,q);sc.lineTo(256,q);sc.stroke();
  sc.strokeStyle='rgba(255,255,248,.42)';sc.lineWidth=.55;sc.beginPath();sc.moveTo(q+2,0);sc.lineTo(q+2,256);sc.moveTo(0,q+2);sc.lineTo(256,q+2);sc.stroke();
 }
 const stoneMap=new T.CanvasTexture(stoneTile);stoneMap.colorSpace=T.SRGBColorSpace;stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;
 const stoneMat=new T.MeshStandardMaterial({map:stoneMap,roughness:.91,side:T.DoubleSide});
 const floorGeo=new T.BufferGeometry(),fp=[],fu=[],fi=[],nT=Math.ceil((tMax-tMin)/.32),nD=Math.ceil((dMax-dMin)/.32);
 for(let i=0;i<=nT;i++)for(let j=0;j<=nD;j++){
  const t=tMin+(tMax-tMin)*i/nT,d=dMin+(dMax-dMin)*j/nD;
  const [x,,z]=pt(t,d,0),edge=min(t-tMin,tMax-t,d-dMin,dMax-d),u=clamp(edge/.28,0,1),rise=.048*u*u*(3-2*u);
  fp.push(x,groundY(x,z)+rise,z);fu.push(t*.25,d*.25);
 }
 for(let i=0;i<nT;i++)for(let j=0;j<nD;j++){
  const a=i*(nD+1)+j,b=a+nD+1;fi.push(a,a+1,b,a+1,b+1,b);
 }
 floorGeo.setAttribute('position',new T.Float32BufferAttribute(fp,3));floorGeo.setAttribute('uv',new T.Float32BufferAttribute(fu,2));floorGeo.setIndex(fi);floorGeo.computeVertexNormals();
 const floor=displayBlock(floorGeo,stoneMat);floor.name='Dallage clair de la terrasse du lac';floor.castShadow=false;floor.receiveShadow=true;

 // A low grey stone retaining wall and compact dark hedge define the cafe
 // edge. The waterfront side stays open for a 6.5 m promenade connection.
 const wallMat=['#96948d','#a09d96','#8e8c85','#aaa69c'],hedgeMat=['#183c2c','#204631','#244b35','#1b402f'];
 const wallLines=[[[tMin,.18],[tMax,.18]],[[tMin,.18],[tMin,5.55]],[[tMax,.18],[tMax,5.55]],[[-8.25,5.55],[1.55,5.55]]];
 for(const [lineIndex,line] of wallLines.entries()){
  const [a,b]=line,dist=hypot(b[0]-a[0],b[1]-a[1]),segments=Math.ceil(dist/.52);
  for(let i=0;i<segments;i++){
   const f0=i/segments,f1=min(1,(i+1)/segments),m=(f0+f1)*.5;
   const p0=[a[0]+(b[0]-a[0])*f0,a[1]+(b[1]-a[1])*f0],p1=[a[0]+(b[0]-a[0])*f1,a[1]+(b[1]-a[1])*f1],pm=[a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m];
   localBeam([p0[0],p0[1],.125],[p1[0],p1[1],.125],.34,.25,wallMat[(i+lineIndex)%wallMat.length]);
   localBeam([p0[0],p0[1],.275],[p1[0],p1[1],.275],.39,.055,'#b5b1a6');
   // Leave a clear opening on the path-facing side; the fourth line itself
   // already stops well before the mapped promenade approach.
   localBeam([p0[0],p0[1],.58],[p1[0],p1[1],.58],.62,.58,hedgeMat[(i*3+lineIndex)%hedgeMat.length]);
   const [x,,z]=pt(pm[0],pm[1],0);terraceObstacles.push([x,z,.39]);
  }
 }

 // Existing compact tables remain at their surveyed places; two front tables
 // make the seating denser. One white parasol sits in front, the others are fir green.
 const tables=[[-4.66,4.0],[0,4.0],[4.66,4.0],[-2.33,2.45],[2.33,2.45]];
 const parasols=[[-4.66,4.0,'#f1eee4'],[0,4.0,'#214a36'],[4.66,4.0,'#173f2d'],[-2.33,2.45,'#204a35'],[2.33,2.45,'#173f2d']];
 const darkChair='#343936',tableTop='#d0c7b2',metal='#414542';
 function tableAt(t,d){
  const [x,,z]=pt(t,d,0);terraceObstacles.push([x,z,.64]);
  pole(surface(t,d,.14),.54,.12,metal);
  localBeam([t-.67,d,.72],[t+.67,d,.72],1.08,.10,tableTop);
  localBeam([t-.59,d,.78],[t+.59,d,.78],.94,.035,'#ddd6c6');
  // Four dark cafe chairs with inward-facing seats and slim backs.
  for(const [ot,od] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const ct=t+ot*1.05,cd=d+od*1.05,st=[-od,ot],half=.255;
   const [cx,,cz]=pt(ct,cd,0);terraceObstacles.push([cx,cz,.34]);
   localBeam([ct+st[0]*half,cd+st[1]*half,.49],[ct-st[0]*half,cd-st[1]*half,.49],.47,.075,darkChair);
   localBeam([ct+st[0]*half,cd+st[1]*half,.78],[ct-st[0]*half,cd-st[1]*half,.78],.075,.52,darkChair);
   for(const side of [-1,1])pole(surface(ct+st[0]*side*.19,cd+st[1]*side*.19,.12),.36,.045,metal);
  }
 }
 for(const [t,d] of tables)tableAt(t,d);

 for(const [index,[t,d,color]] of parasols.entries()){
  const radius=index<3?1.42:1.32,stem=surface(t,d,0),white=color==='#f1eee4';
  pole(stem,3.14,.075,metal);
  for(let i=0;i<12;i++){
   const point=j=>surface(t+radius*cos(j*tau/12),d+radius*sin(j*tau/12),2.55);
   const mid=surface(t,d,3.17),panel=white?(i%2?'#f5f3ec':'#e8e5dc'):(i%2?'#214b36':color);
   face(mid,point(i),point(i+1),mid,panel);
   localBeam([t,d,3.1],[t+radius*cos(i*tau/12),d+radius*sin(i*tau/12),2.55],.025,.028,white?'#d5d1c7':'#3a6049');
  }
  const cap=surface(t,d,3.19);pole(cap,.13,.11,white?'#d5d0c4':'#315a43');
 }

 // Mature clipped trees behind the parasols, kept off the mapped paths.
 const treeMat=new T.MeshStandardMaterial({color:0x254b34,roughness:.95});
 for(const [t,d] of [[-6.2,-1.05],[-1.8,-1.05],[5.7,-1.05]]){
  const [x,,z]=pt(t,d,0),g=groundY(x,z);pole([x,g,z],2.35,.22,'#6b5942');
  const crown=new T.SphereGeometry(1,12,9);crown.scale(1.18,1.03,.96);crown.translate(x,g+2.66,z);
  const tree=displayBlock(crown,treeMat);tree.name='Arbre taillé de la terrasse';tree.castShadow=true;tree.receiveShadow=true;
  terraceObstacles.push([x,z,.47]);
 }
}
quayside();sacredFront(false);sacredFront(true);lakeTerrace();
for(const [key,g] of pieces){displayBlock(buffer(g),streetMat);pieces.delete(key)}
