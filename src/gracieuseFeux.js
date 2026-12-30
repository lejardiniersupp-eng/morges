// Feux synchronisés des trois traversées du carrefour de la Gracieuse et de la route de Genève.
// Les têtes centrales reprennent les positions des îlots vérifiés dans Street View.
const gracieuseLights=[];
{
 const gracieuseTargets=[184,185,186];

 const gracieuseMetal=new T.MeshStandardMaterial({color:0x252a2c,roughness:.76,metalness:.12});
 const gracieusePole=new T.MeshStandardMaterial({color:0x737b7c,roughness:.58,metalness:.34});
 const gracieuseLens=[
  new T.MeshStandardMaterial({color:0x6f1114,emissive:0x9f090d,emissiveIntensity:.08,roughness:.3}),
  new T.MeshStandardMaterial({color:0x72520b,emissive:0xb88808,emissiveIntensity:.08,roughness:.3}),
  new T.MeshStandardMaterial({color:0x14532c,emissive:0x07852f,emissiveIntensity:.08,roughness:.3})
 ];

 const point=(p,t,s)=>[
  p.x+cos(p.a)*t-sin(p.a)*s,
  p.z+sin(p.a)*t+cos(p.a)*s
 ];
 function addHead(x,z,a,name,source){
  const y=groundY(x,z),angle=Math.atan2(-cos(a),-sin(a));
  // Les optiques regardent l'approche venant du côté t négatif.
  const body=new T.Mesh(new T.BoxGeometry(.37,.91,.25),gracieuseMetal);
  body.position.set(x,y+2.61,z);body.rotation.y=angle;body.castShadow=true;scene.add(body);registerStreetProp(body);
  const hood=new T.Mesh(new T.BoxGeometry(.43,.99,.055),gracieuseMetal);
  hood.position.set(x-cos(a)*.116,y+2.61,z-sin(a)*.116);hood.rotation.y=angle;scene.add(hood);registerStreetProp(hood);
  const lenses=[];
  for(let i=0;i<3;i++){
   const lens=new T.Mesh(new T.SphereGeometry(.083,14,10),gracieuseLens[i].clone());
   lens.rotation.y=angle;lens.scale.z=.42;lens.position.set(x-cos(a)*.153,y+2.92-i*.27,z-sin(a)*.153);scene.add(lens);registerStreetProp(lens);lenses.push(lens)
  }
  const support=new T.Mesh(new T.CylinderGeometry(.045,.06,2.52,10),gracieusePole);
  support.position.set(x,y+1.26,z);support.castShadow=true;scene.add(support);registerStreetProp(support);
  addVerge([x,y,z],[x,y,z],.05,3.1);
  body.name='Tête de feu tricolore '+name;support.name='Poteau de feu tricolore '+name;
  gracieuseLights.push({lenses,name,source})
 }
 for(const source of gracieuseTargets){
  const p=passagePoints.find(q=>q.source===source);
  if(!p)continue;
  if(p.island)addHead(...point(p,3.02,0),p.a,'central '+source,source);
  if(source===185||source===186){
   addHead(...point(p,.83,p.w*.5+.54),p.a,'bord droit '+source,source)
  }
 }
}
// Cycle de jeu avec une seconde de dégagement entre la rue transversale et la route principale.
function phaseGracieuse(source,t){
 const q=(t+(source===184?11:0))%22;
 return q<11?0:q<12?1:q<19?2:3
}
function updateGracieuseFeux(t){
 for(const head of gracieuseLights){
  const phase=phaseGracieuse(head.source,t);
  if(head.phase===phase)continue;
  head.phase=phase;
  head.lenses.forEach(({material},i)=>{
   const on=phase===i||(phase===1&&i===0)||(phase===3&&i===1);
   material.emissiveIntensity=on?2.15:.035;
   material.color.set(on?[0x9b171a,0xa98118,0x16703a][i]:[0x341011,0x322609,0x102b1d][i])
  })
 }
}
updateGracieuseFeux(0);
const regulatedCrossings=passagePoints.filter(p=>[184,185,186].includes(p.source));
function approachRed(x,z,dx,dz,t){
 if(x<1278||x>1602||z< -1255||z> -1163)return false;
 for(const p of regulatedCrossings){
  const a=cos(p.a),b=sin(p.a),u=x-p.x,v=z-p.z;
  if(dx*a+dz*b<.8*hypot(dx,dz))continue;
  const side=v*a-u*b,fwd=u*a+v*b;
  if(fwd< -6.75||fwd> -6.08||side<0||side>p.w*.5)continue;
  return phaseGracieuse(p.source,t)!==2
 }
 return false
}
