// Rue de la Gare, deux branches devant le 27 et deux devant le Pont-Neuf.
// Relevé SWISSIMAGE 2026. Les identifiants OSM sont conservés dans le tableau.
// Le profil 420 traverse deux chaussées. Sept puis cinq bandes de part et d'autre.
const gareMedian={x:-184.463,z:-410.432,a:.8178,island:1.58};
{
 const survey=(source,x,z,a,depth,rangs,guidage=false)=>{
  const p=passagePoints.find(p=>p.source===source);
  if(!p)return;
  Object.assign(p,{x,z,a,depth,rangs,count:rangs.length,w:rangs.at(-1)-rangs[0]+.56,guidage,gare:true,adjusted:true})
 };
 survey(78,-203.65,-421.78,.7356,4.21,[-2.02,-1.01,.01,1,2.02]);
 survey(79,-195.41,-431,.7161,4.25,[-3,-2.01,-1,0,1,2,3]);
 survey(94,-184.3,-428.69,-.832,3.96,[-4.95,-3.99,-2.98,-2.04,-1.05,-.05,.96,1.95,2.96,3.95,4.95],true);
 // La bordure et les bandes sont en biais, le guidage reste rectiligne.
 const oblique=passagePoints.find(p=>p.source===94);
 if(oblique)oblique.extremites=oblique.rangs.map(s=>[-1.98+.11-.117*s,1.98+.11-.117*s]);
 const half=(id,offset,rows)=>survey(id,-183.67-sin(.8178)*offset,-411.15+cos(.8178)*offset,.8178,3.73,rows.map(d=>d-offset),true);
 half(140,-3.285,[-6.34,-5.29,-4.31,-3.24,-2.27,-1.22,-.23]);
 half(146,4.36,[2.38,3.37,4.34,5.32,6.34]);
 if(!refugeSigns.some(([x,y,z])=>hypot(x-gareMedian.x,z-gareMedian.z)<4)){
  const {x,z,a,island}=gareMedian;
  for(let s of [-1,1])refugeIsland(x,z,a,island,s,true,true);
  mesures.ilots.push(gareMedian)
 }
 // Bac de plantation sur le refuge occidental. Forme conique à rebord en terre cuite.
 const x=-199.56,z=-425.46,h=groundY(x,z)+.036;
 const tier=(bottom,top,y0,y1,col)=>{
  const point=(i,r,y)=>[x+cos(tau*i/24)*r,h+y,z+sin(tau*i/24)*r];
  for(let i=0;i<24;i++)face(point(i,bottom,y0),point(i+1,bottom,y0),point(i+1,top,y1),point(i,top,y1),col)
 };
 tier(.62,.75,0,.86,'#b37256');tier(.75,.805,.79,.82,'#80402b');
 tier(.805,.805,.82,.92,'#ce8766');tier(.805,.68,.92,.92,'#df9c77');tier(.68,.68,.92,.83,'#945438');
 tier(.68,0,.83,.83,'#473529');
 addVerge([x,h,z],[x,h,z],.73,.91);
 for(let j=0;j<5;j++){
  const s=j*tau/5,tip=[x+.27*cos(s),h+3.25+j*.1,z+.27*sin(s)];
  beam([x,h+.82,z],tip,.071,.073,'#65513a')
 }
 // Feuillage en touffes de tailles différentes, regroupé avec le mobilier local.
 const tuft=new T.IcosahedronGeometry(1,1),vertices=tuft.attributes.position;
 for(let j=0;j<13;j++){
  const angle=j*2.4,r=.49+.16*cos(j*3.1),u=x+.54*sin(angle),v=z+.54*cos(angle);
  const vertex=i=>[u+r*vertices.getX(i),h+2.78+j*.135+r*1.3*vertices.getY(i),v+r*vertices.getZ(i)];
  for(let k=0;k<vertices.count;k+=3){
   const a=vertex(k);face(a,vertex(k+1),vertex(k+2),a,['#46622f','#506a35','#456431','#55763b','#4b6b2c'][(j+k)%5])
  }
 }
 tuft.dispose();
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
// Marquages exprimés dans le repère de la photo, en mètres, axe vers le lac.
function gareJunction(c,x,z,w,h){
 if(x> -167||x+w< -212||z> -398||z+h< -441)return;
 c.save();c.translate(-191,-419);c.rotate(.79);
 const yellow='#e4ba51',white='#e8e6db';
 const line=(x,z,i,j,color=white,width=.132,dash=[])=>{
  c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.lineCap='butt';c.setLineDash(dash);
  c.moveTo(x,z);c.lineTo(i,j);c.stroke();c.setLineDash([])
 };
 // Bande cyclable transversale sur le grand refuge, séparée du passage.
 for(let v of [-8.85,-7.32])line(v,-1.32,v,4.44,yellow,.12);
 for(let s of [-.56,3.75]){
  c.save();c.translate(-8.12,s);
  for(let q of [-.31,.31]){c.beginPath();c.arc(q,0,.184,0,tau);c.strokeStyle=yellow;c.lineWidth=.055;c.stroke()}
  for(let [a,b,d,e] of [[-.31,0,-.12,-.29],[-.12,-.29,.11,0],[.11,0,-.31,0],[.11,0,.23,-.29],[.23,-.29,-.12,-.29],[.31,0,.18,-.4],[.18,-.4,.32,-.4]])line(a,b,d,e,yellow,.053);
  c.restore()
 }
 for(let j of [-1.36,4.45])line(-8.96,j,8.87,j>0?2.57:.73,white,.17,[1.11,.87]);
 line(-7.56,-6.73,7.95,-5.14,yellow,.15,[1.05,.96]);
 line(-15.8,8.26,7.25,6.43,yellow,.15,[2,2.45]);
 for(let i=0;i<5;i++){
  let a=-7.45+.78*i;
  c.beginPath();c.moveTo(a,-8.09);c.lineTo(a+.59,-8.05);c.lineTo(a+.306,-8.65);c.fillStyle=white;c.fill()
 }
 c.restore()
}
