// Rue de la Gare. Voies de bus le long des deux quais latéraux relevés.
// Les trottoirs ne sont élargis qu'entre les deux limites de quai OSM.
function gareLanes(ctx,x,z,w,h,detail){
 if(x> -140||x+w< -200||z> -350||z+h< -423)return;
 const c=ctx;c.save();c.translate(-176.35,-403.09);c.rotate(.869);
 c.beginPath();for(let [u,v] of [[-10.95,-6.65],[-2.3,-7.09],[37.48,-6.4],[50,-3.5],[52,3.58],[44,8.56],[32.41,8.34],[19,8.56],[8,9.22],[-2,7.55],[-10.2,7.2]])c.lineTo(u,v);
 c.closePath();c.fillStyle='#585a58';c.fill();
 c.save();c.clip();
 if(detail){
  const pat=c.createPattern(asphalt,'repeat');
  if(pat){pat.setTransform(new DOMMatrix().scale(.013,.013));c.globalCompositeOperation='multiply';c.globalAlpha=.15;c.fillStyle=pat;c.fillRect(-14,-10,69,22)}
 }
 c.restore();
 const stroke=(pts,color,width)=>{
  c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='butt';c.beginPath();for(const [u,v] of pts)c.lineTo(u,v);c.stroke()
 };
 stroke([[-3,-7.13],[37.5,-6.46],[47,-4.2]],'#cac8bc',.19);
 stroke([[1,8.18],[8,9.24],[19,8.62],[32.42,8.43],[44,8.59]],'#d0c9b8',.21);
 stroke([[-8.66,1.5],[1,.69],[13,.34]],'#ecebd6',.135);
 for(let t=15;t<=40;t+=5)stroke([[t,.3],[t+2.1,.3]],'#e7e5ce',.115);
 for(let dir of [-1,1]){
  const pts=[],start=dir<0?-2:7;
  for(let i=0;i<=14;i++){
   const t=start+2*i;let side=dir<0?-6.84+t*.015:8.76-.016*(t-start);
   pts.push([t,side-dir*(i%2?2.44:.39)])
  }
  stroke(pts,'#e6b743',.145)
 }
 c.restore()
}
// Face sud-ouest de l'immeuble 1664 visible sur la photo municipale de la passerelle.
{
 const dx=33.19,dz=29.23,len=hypot(dx,dz),u=dx/len,v=dz/len;
 const at=(t,d,h)=>[-241.12+u*t-v*d,4.82+h,-419.44+v*t+u*d];
 const band=(t,e,d,h,w,s,col)=>beam(at(t,d,h),at(e,d,h),w,s,col);
 const blue='#275b8d',enamel='#e5e6de',steel='#324550',shade='#273d4c';
 band(0,len,.071,3.82,.22,7.9,enamel);
 for(let j=0;j<2;j++){
  let y=2.6+j*3.12;
  band(.35,len-.35,.21,y,.068,1.52,shade);
  for(let t=.3;t<=len;t+=1.35)pole(at(t,.238,y-.76),1.52,.06,'#aebfc3');
  band(0,len,.24,y-.79,.18,.1,'#b7b4aa')
 }
 for(let x=.34;x<len;x+=6.22){
  let end=min(len,x+6.13);
  if(end-x<3)break;
  band(x,end,.08,13.9,.21,12.24,enamel);
  for(let j=0;j<4;j++){
   let y=7.95+j*3.06;
   band(x+.17,end-.18,.215,y+1.39,.045,2.53,'#46667b');
   for(let t=x+.18;t<end;t+=1.46)pole(at(t,.255,y+.14),2.54,.077,'#f2f1e9');
   band(x,end,.72,y,1.47,.18,'#c5c9c7');
   band(x,end,1.415,y+.47,.065,.76,blue);
   band(x,end,1.444,y+1.06,.06,.056,steel);
   for(let t=x;t<end;t+=1.5)pole(at(t,1.47,y+.08),1.01,.05,steel);
   band(x,x+.105,.71,y+1.45,1.45,2.95,enamel)
  }
 }
 // Dallage de la liaison piétonne entre le double passage jaune et le tablier.
 const points=[[-188.02,-402.2],[-195.55,-394.89],[-206.95,-383.29]];
 for(let j=1;j<points.length;j++){
  let [x,z]=points[j-1],[a,b]=points[j],l=hypot(a-x,b-z),n=Math.ceil(l/.44);
  const pos=(t,s,y)=>{let i=x+(a-x)*t/n-(b-z)*s/l,k=z+(b-z)*t/n+(a-x)*s/l;return [i,groundY(i,k)+y,k]};
  for(let i=0;i<n;i++){
   beam(pos(i,0,.003),pos(i+1,0,.003),3.07,.077,'#958f85');
   for(let s of [-1,1])beam(pos(i,s*1.57,.021),pos(i+1,s*1.57,.021),.137,.096,'#c3bcac')
  }
 }
 // Bornes basses striées aux deux rives, en retrait du passage.
 for(let [x,z] of [[-220.25,-365.23],[-208.48,-384.55]]){
  let h=groundY(x,z);pole([x,h,z],.92,.159,'#303d3f');
  for(let i=0;i<4;i++)pole([x,h+.67+i*.055,z],.032,.165,'#f1da99');
  addVerge([x,h,z],[x+.02,h,z],.098,.92)
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
