// Numéros stables de tiles/verges.json, avant filtrage des doublons.
// Largeurs extérieures et dimensions des îlots approximées sur les panoramas.
// Le passage de Marcelin nord a déjà deux axes OSM distincts (158 et 164).
const markedProfiles=new Map([
 [0,[3.2,3]],[1,[5.7,6]],[2,[7.55,8]],[3,[5.3,6]],[7,[9.2,9]],[8,[6.54,7]],[9,[4.32,4]],[10,[5.52,6]],
 [13,[9.8,4,4,1.65]],[14,[11.6,5,5,1.73]],[15,[6.1,6]],[16,[7.1,7]],
 [46,[12,6,5,1.5]],[107,[7.9,3,3,1.55]],[151,[8.1,3,3,1.62]],[152,[7.9,3,3,1.48]],
 [158,[4.05,4]],[164,[4.05,4]],[159,[9.7,10]],[170,[8.89,7]],
 [184,[16.6,7,8,1.55]],[185,[11.55,5,5,1.48]],[186,[11.64,5,5,1.70]],
 [178,[10.8,10]],[179,[7.4,7]],[180,[4.2,4]],[183,[14.03,14]]
]);
const refugeSigns=[];
let refugeIsland;
{
 const cap=canvas(128),ctx=cap.getContext('2d');
 ctx.fillStyle='#125193';ctx.beginPath();ctx.arc(64,64,61,0,tau);ctx.fill();
 ctx.strokeStyle='#f6f2de';ctx.lineWidth=4;ctx.stroke();
 ctx.lineCap='square';ctx.lineWidth=13;
 ctx.beginPath();ctx.moveTo(38,38);ctx.lineTo(90,90);ctx.moveTo(55,90);ctx.lineTo(90,90);ctx.lineTo(90,55);ctx.stroke();
 const tx=new T.CanvasTexture(cap);tx.colorSpace=T.SRGBColorSpace;
 const arrow=new T.MeshBasicMaterial({map:tx,alphaTest:.45,toneMapped:false}),disk=new T.CircleGeometry(.272,24);
 const back=new T.MeshStandardMaterial({color:0x707578,side:T.DoubleSide});
 const island=(x,z,a,width,direction,signal=true,compact=false)=>{
  const u=cos(a)*direction,v=sin(a)*direction;
  const at=(t,s,h)=>{let i=x+u*t-v*s,j=z+v*t+u*s;return [i,groundY(i,j)+h,j]};
  // Flush through the refuge. The raised nose begins beyond the walking line.
  const l=width/2,tip=compact?2.43:3.08;
  for(let j=0;j<12;j++){
   const s=pi*(j/12-.5),e=pi*((j+1)/12-.5);
   const point=b=>at(tip+l*cos(b),l*sin(b),compact?.092:.126);
   const p=point(s),q=point(e);
   face(at(tip,0,compact?.092:.126),p,q,at(tip,0,compact?.092:.126),compact?'#dadbce':'#908e82');
   beam(p,q,.105,.116,'#c8c2b2')
  }
  beam(at(2.08,0,compact?.036:.053),at(tip,0,compact?.036:.053),width,compact?.11:.145,compact?'#dadbce':'#8d8a7d');
  for(let side of [-1,1]){
   beam(at(2.08,side*l,.119),at(tip,side*l,.119),.104,.119,'#cec9b9');
   if(!compact)beam(at(1.95,side*(l+.15),.03),at(5.55,side*(l+.13),.03),.101,.013,'#ede9d9')
  }
  if(!signal)return;
  const shaft=compact?2.59:3.02,base=at(shaft,0,0);
  pole(base,1.6,.055,'#686d6c');
  for(let i=0;i<8;i++)pole(at(shaft,0,.15+i*.095),.095,.139,i%2?'#171c21':'#f3b62e');
  const front=new T.Mesh(disk,arrow),rear=new T.Mesh(disk,back);
  front.position.set(...at(shaft+.049,0,1.5));rear.position.set(...at(shaft+.028,0,1.5));
  front.rotation.y=rear.rotation.y=Math.atan2(u,v);scene.add(front,rear);
  addVerge(base,at(shaft+.02,0,0),.088,1.8);refugeSigns.push(base)
 };
 refugeIsland=island;
 for(const p of passagePoints){
  const profile=markedProfiles.get(p.source);if(!profile)continue;
  const [w,left,right,gap]=profile;
  p.w=w;p.count=left+(right||0);
  if(gap){
   Object.assign(p,{left,right,island:gap});
   for(let dir of [-1,1])island(p.x,p.z,p.a,gap,dir,dir<0||![184,185,186].includes(p.source))
  }
 }
 // Saint-Domingue has a staggered route, with a clear walking strip between the noses.
 for(let dir of [-1,1])island(371.51+dir*.642,-733.925-dir*.766,-.8724,1.58,dir);
 // A single refuge between the two separately surveyed carriageways.
 island(-630.55,-1283.53,1.48,1.57,1);
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
// Blend the mouth of a wider junction into the narrower road in the source model.
function paintedApproaches(c,x,z,w,h,mask=false){
 for(let p of passagePoints){
  if(p.x<x-15||p.z<z-15||p.x>x+w+15||p.z>z+h+15)continue;
  const d=(p.depth||3.9)*.5+.12,s=p.w*.5+.03;
  c.save();c.translate(p.x,p.z);c.rotate(p.a);
  // Use the road surface itself as the strip backing. Same grain and lighting on both sides.
  c.fillStyle=mask?'#fff':'#60615e';
  if((markedProfiles.has(p.source)||p.source===182)&&![0,9,158,164].includes(p.source)){
   const match=nearestAxis(p.x,p.z,4.5);
   const reach=p.source===16?12:p.source===184?15:7.5,r=min(s,(match?.w||p.w)*.5);
   const approach=p.source===16?1.68:r,bend=p.source===184?8.8:4.4;
   c.beginPath();c.moveTo(-reach,-approach);
   c.bezierCurveTo(-bend,-approach,-4.5,-s,-d,-s);c.lineTo(d,-s);
   c.bezierCurveTo(4.5,-s,bend,-r,reach,-r);c.lineTo(reach,r);
   c.bezierCurveTo(bend,r,4.5,s,d,s);c.lineTo(-d,s);
   c.bezierCurveTo(-4.5,s,-bend,approach,-reach,approach);c.closePath();c.fill()
  }else c.fillRect(-d,-s,d*2,s*2);
  c.restore()
 }
}
