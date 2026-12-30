// Street-view confirmed frontage details around the Route de Lully / Rue du Centre junction.
// Load after verges.js and before gardens.js so these surveyed barriers join gardens.lines.
// Route de la Gare au passage 1, garder la haie laser de haies.js.
// La seconde rangée estimée condamnait la sixième barre et le trottoir.
// Courtes sections visibles, en laissant l'accès piéton ouvert.
for(let [id,start,end,side,height] of [[0,-10,7,-5.05,1.38],[9,3,13,4.36,2.05]]){
 const [x,z,a]=verges.zebra[id];
 const p=[start,end].map(t=>[x+t*cos(a)-side*sin(a),z+t*sin(a)+side*cos(a)]);
 gardens.lines.push({id:991500100+id,kind:'hedge',blocks:true,height,width:.81,color:'#365334',p})
}
const lullyVerifiedLines=[
 // Rue du Centre 1, westbound village side: pale rendered wall and dense hedge above it.
 {id:991000001,kind:'wall',blocks:true,height:1.0,width:.24,color:'#aaa9a5',p:[[-1604.25,20.12],[-1610.8,25.86],[-1617.7,31.95]]},
 {id:991000002,kind:'hedge',blocks:true,height:1.92,width:.82,base:.63,color:'#42553b',p:[[-1604.55,20.48],[-1611.1,26.23],[-1617.95,32.30]]},
 // Visible driveway/gate opening; low masonry and trimmed hedge resume beyond it.
 {id:991000003,kind:'wall',blocks:true,height:.56,width:.22,color:'#b2b0a8',p:[[-1623.9,37.6],[-1631.2,44.0],[-1638.2,50.2]]},
 {id:991000004,kind:'hedge',blocks:true,height:1.28,width:.72,base:.28,color:'#536b43',p:[[-1624.25,37.9],[-1631.55,44.3],[-1638.55,50.5]]},
 // Opposite edge: low light concrete wall topped by a simple metal fence.
 {id:991000005,kind:'wall',blocks:true,height:.60,width:.25,color:'#c2c0b9',p:[[-1608.95,15.45],[-1616.1,21.7],[-1623.4,28.1]]},
 {id:991000006,kind:'fence',blocks:true,height:1.60,width:.075,base:.58,color:'#626c6d',p:[[-1608.95,15.45],[-1616.1,21.7],[-1623.4,28.1]]},
 // Dense established planting and the short return wall in front of the house.
 {id:991000007,kind:'hedge',blocks:true,height:2.35,width:1.02,base:0,color:'#344a31',p:[[-1609.5,15.95],[-1616.7,22.25],[-1623.9,28.55]]},
 {id:991000008,kind:'wall',blocks:true,height:.62,width:.24,color:'#c2c0b9',p:[[-1623.4,28.1],[-1627.1,31.4],[-1630.0,34.2]]},
 // Low pedestrian rail beside the Rue du Centre entrance, adjacent to the mapped crossing.
 {id:991000009,kind:'fence',blocks:true,height:.72,width:.075,base:0,color:'#566164',p:[[-1574.10,-3.35],[-1572.85,-4.05]]}
];
// Project the observed frontages onto the game's simplified carriageway.
const villageRoad=city.ways.filter(([k,w,p])=>k==='minor'&&p.includes(-1630.3));
for(let l of lullyVerifiedLines){
 if(l.id===991000009){l.p=[[-1600.4,3.4],[-1602.2,7.5]];continue}
 // Reculer les clôtures derrière les rives de la rue du Centre.
 const offset=(l.id<=991000004?-1:1)*((l.id<=991000002?5.82:l.id>=991000005?5.1:4.63)+(l.kind==='hedge'?.58:0));
 l.p=l.p.map(([x,z])=>{
  const n=nearestAxis(x,z,16,villageRoad);
  return [n.x+sin(n.a)*offset,n.z-cos(n.a)*offset]
 })
}
// Street View, 4 route de Lully, August 2024. The masonry is low on both sides.
const lullyNorth=[[-1582,-16.7],[-1574,-13.85],[-1564,-9.48],[-1552,-4.42],[-1543,-.24],[-1533,4.35]];
const lullySouth=[[-1590,16.04],[-1581,15.51],[-1570,14.37],[-1558,14.16],[-1549,15.41]];
// Continuation surveyed along Rue du Centre toward the north-west.
// The access at the first axis point remains clear; barriers sit at frontage offsets.
const lullyCentreAxis=[[-1630.3,36.2],[-1655.0,59.6],[-1662.4,67.4]];
function lullyOffsetLine(offset){
 const normals=[];
 for(let i=0;i<lullyCentreAxis.length;i++){
  const a=lullyCentreAxis[Math.max(0,i-1)],b=lullyCentreAxis[Math.min(lullyCentreAxis.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],n=hypot(dx,dz)||1;
  normals.push([dz/n,-dx/n])
 }
 return lullyCentreAxis.map(([x,z],i)=>[x+normals[i][0]*offset,z+normals[i][1]*offset])
}
const lullyRightWall=lullyOffsetLine(3.8),lullyRightHedge=lullyOffsetLine(4.45),lullyLeftWall=lullyOffsetLine(-4.55);
// Muret du chemin des Plantées et clôture à gauche dans le sens du giratoire.
const planteesEst=[[-1583.55,-57.6],[-1583.58,-49.6],[-1583.94,-45.5],[-1584.36,-40.1]];
gardens.lines.push(...lullyVerifiedLines,
 {id:991000021,kind:'wall',height:.61,width:.2,color:'#8a877d',p:planteesEst,blocks:true},
 {id:991000022,kind:'fence',height:1.56,base:.64,width:.06,color:'#3b5545',p:planteesEst,blocks:true},
 {id:991000023,kind:'hedge',height:1.87,base:.57,width:.71,color:'#34542b',p:planteesEst.map(([x,z])=>[x+.51,z]),blocks:true},
 {id:991000010,kind:'wall',height:.54,width:.28,color:'#90887c',p:lullyNorth,blocks:true},
 {id:991000011,kind:'wall',height:.51,width:.29,color:'#968878',p:lullySouth,blocks:true},
 {id:991000012,kind:'hedge',height:2.08,base:.39,width:1.05,color:'#38522b',p:lullySouth.map(([x,z])=>[x,z+.58]),blocks:true},
 // Stone plinth and high living hedge on the right, pale masonry on the left.
 {id:991000013,kind:'wall',height:.62,width:.26,color:'#9e998d',p:lullyRightWall,blocks:true},
 {id:991000014,kind:'hedge',height:2.42,base:.62,width:.92,color:'#3d5738',p:lullyRightHedge,blocks:true},
 {id:991000015,kind:'wall',height:1.08,width:.28,color:'#d4d0c6',p:lullyLeftWall,blocks:true});

for(let j=1;j<lullyNorth.length;j++){
 const [x,z]=lullyNorth[j-1],[u,v]=lullyNorth[j],n=Math.ceil(hypot(x-u,z-v)/2.28);
 const p=(t,h)=>{let a=x+(u-x)*t/n,b=z+(v-z)*t/n;return [a,groundY(a,b)+h,b]};
 for(let i=0;i<n;i++){
  pole(p(i,.44),1.76,.126,'#756754');
  for(let k=0;k<10;k++)beam(p(i,.59+k*.157),p(i+1,.59+k*.157),.082,.152,['#7a6d5d','#807263','#837567','#756757'][(i+k*7)%4])
 }
}
// Thin black reflector posts stay outside the marked access, along the road edges.
function lullyAxisPoint(t,offset){
 let remain=t;
 for(let i=1;i<lullyCentreAxis.length;i++){
  const a=lullyCentreAxis[i-1],b=lullyCentreAxis[i],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
  if(remain<=len||i===lullyCentreAxis.length-1){const f=clamp(remain/len,0,1),nx=dz/len,nz=-dx/len;return [a[0]+dx*f+nx*offset,a[1]+dz*f+nz*offset]}
  remain-=len
 }
 return lullyCentreAxis.at(-1)
}
for(let t of [7.5,17.5,28.5])for(let side of [-1,1]){
 const [x,z]=lullyAxisPoint(t,side*3.18),y=groundY(x,z);
 pole([x,y,z],.82,.046,'#171a1b');
 pole([x,y+.57,z],.12,.052,'#e6e0cc')
}
for(let t of [9,20,31]){
 const [x,z]=lullyAxisPoint(t,-6.15);city.trees.push([x,z,8.6+(t%3)*.45])
}
{
 const x=-1576.54,z=-3.05,y=groundY(x,z);
 pole([x,y,z],3.13,.072,'#737b7d');
 for(let [i,[label,col]]of [['A1','#287453'],['Morges','#204789'],['Z.I. Tolochenaz','#e0e0d7']].entries()){
  sign(label,x,y+3.02-i*.37,z,-1.912,1.67,.332,col,i===2?'#282c2d':'#ffffff')
 }
}
