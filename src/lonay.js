// Relevés de terrain à l'est. Les demi-passages mesurés restent deux tronçons indépendants.
const eastIslands=[];
{
 for(let [id,gap] of [[172,1.76],[173,1.85],[176,1.78],[177,1.32],[181,1.45]]){
  const [x,z,a]=verges.zebra[id],p=passagePoints.find(q=>q.source===id);
  if(!p||!passagePoints.some(q=>q.source===-1&&hypot(x-q.x,z-q.z)<5))continue;
  if(refugeSigns.some(q=>hypot(q[0]-x,q[2]-z)<5))continue;
  for(let side of [-1,1])refugeIsland(x,z,a,gap,side,id===177||id===176?side>0:id===181?side<0:side>0);
  const item={x,z,a,island:gap};
  mesures.ilots.push(item);eastIslands.push(item)
 }
 // L'ombre du feuillage a masqué une partie des bandes au détecteur.
 // Positions relues sur SWISSIMAGE en repère local et confirmées à hauteur de rue.
 const adjust=(id,s,offsets,depth)=>{
  const p=passagePoints.find(q=>q.source===id);if(!p)return;
  const [x,z,a]=verges.zebra[id];
  Object.assign(p,{x:x-s*sin(a),z:z+s*cos(a),a,depth,adjusted:true,rangs:offsets,
    count:offsets.length,w:offsets.at(-1)-offsets[0]+.56,guidage:0})
 };
 adjust(175,-.30,[-2.48,-1.48,-.48,.52,1.52,2.48],3.14);
 adjust(182,1.13,[-4.54,-3.56,-2.53,-1.5,-.51,.5,1.49,2.48,3.48,4.54],3.95);
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
// Les ombres des arbres morcellent les marquages jaunes sur l’orthophoto.
// Écarter les fragments des deux zones redessinées avant le décodage par peindreMarques.
// Les polygones sont encore en incréments de 5 cm. Les lignes continues restent intactes.
{
 const windows=[[175,-8.35,1.85,-3.02,3.24],[182,-5.95,4.11,-4.12,6.13]];
 mesures.marques=mesures.marques.filter(([type,ring])=>{
  if(type!==1)return true;
  for(const [id,t0,t1,s0,s1] of windows){
   const [x,z,a]=verges.zebra[id];
   if(abs(ring[0]/20-x)>11||abs(ring[1]/20-z)>11)continue;
   let dx=-x,dz=-z,inside=true;
   for(let i=0;i<ring.length;i+=2){
    dx+=ring[i]/20;dz+=ring[i+1]/20;
    const t=dx*cos(a)+dz*sin(a),s=dz*cos(a)-dx*sin(a);
    if(t<t0||t>t1||s<s0||s>s1){inside=false;break}
   }
   if(inside)return false
  }
  return true
 })
}
// Marquages posés sur la texture de chaussée pour suivre le relief, sans dalle flottante.
function lonayMarkings(c,x,z,w,h){
 for(let id of [174,182,184,185,186,187]){
  const p=passagePoints.find(p=>p.source===id);
  if(!p||p.x<x-20||p.x>x+w+20||p.z<z-20||p.z>z+h+20)continue;
  c.save();c.translate(p.x,p.z);c.rotate(p.a);
  const white='#e6e3d6',yellow='#e8b43a',line=(x,z,w,h,col=white)=>{c.fillStyle=col;c.fillRect(x,z,w,h)};
  if(id===187){
   // Deux damiers en travers de l'avenue de Morges, aux deux bords du plateau.
   for(let edge of [-11.9,1.93])for(let j=0;j<3;j++)for(let i=0;i<14;i++)
    if((i+j)%2===0)line(edge+j*.47,-3.29+.47*i,.47,.47);
  }
  if(id===174)line(2.28,-3.04,9,.11,yellow);
  if(id===182){
   line(3.22,-4.65,11.4,1.33,'#b95145');
   for(let i=0;i<6;i++){
    line(3.25+2*i,-4.81,.93,.12,yellow);
    line(3.25+2*i,-3.23,.93,.12,yellow);
    c.fillStyle=white;c.beginPath();c.moveTo(2.85+i*.72,-5.71);c.lineTo(3.42+i*.72,-5.71);c.lineTo(3.135+i*.72,-5.09);c.fill()
   }
  }
  if(id===184){
   c.fillStyle=white;
   for(let j=0;j<7;j++){
    const d=1.36+j*.74;
    c.beginPath();c.moveTo(4.97,d);c.lineTo(4.97,d+.53);c.lineTo(4.36,d+.265);c.fill()
   }
  }
  if(id===185){
   const s=4.45;
   line(-9,s-.76,6.63,.12,yellow);line(-2.64,s-.76,.32,1.45,yellow);
   c.strokeStyle=yellow;c.lineWidth=.071;
   for(let t of [-4.08,-5.47]){c.beginPath();c.ellipse(t,s,.36,.22,0,0,tau);c.stroke()}
   c.beginPath();for(let [t,d] of [[-5.47,0],[-4.85,-.4],[-4.72,.13],[-5.47,0],[-4.37,-.32],[-4.08,0],[-4.37,-.32],[-4.37,-.52]])c.lineTo(t,s+d);
   c.stroke()
  }
  if(id===186)line(-5.23,.94,.48,4.45);
  c.restore()
 }
}
