// Passage 222, avenue de Marcelin. Street View août 2024 et loupe SWISSIMAGE.
// Chargé après warnery.js et trottoirs.js. Les feux restent en bord de chaussée.
{
 const found=passagePoints.find(q=>hypot(q.x+406.12,q.z+796.5)<.6);
 // Relevé Passages.csv si le point source n'est pas dans l'index OSM actif.
 const p=found||{x:-406.12,z:-796.5,a:.6314,w:6.54};
 const a=p.a,u=cos(a),v=sin(a),w=p.w||6.54;
 const at=(t,s)=>[p.x+u*t-v*s,p.z+v*t+u*s];
 const yAt=(x,z)=>walkSurface(x,z)??groundY(x,z);
 const poleMat=new T.MeshStandardMaterial({color:0x9ba2a2,roughness:.5,metalness:.62});
 const housingMat=new T.MeshStandardMaterial({color:0x303638,roughness:.68,metalness:.16});
 const lensMats=[
  new T.MeshStandardMaterial({color:0x7d2024,emissive:0xa6191e,emissiveIntensity:.2,roughness:.3}),
  new T.MeshStandardMaterial({color:0x796016,emissive:0xb58a0f,emissiveIntensity:.12,roughness:.3}),
  new T.MeshStandardMaterial({color:0x1d6336,emissive:0x14823b,emissiveIntensity:.12,roughness:.3})
 ];
 const buttonBoxMat=new T.MeshStandardMaterial({color:0xe4bd31,roughness:.72,metalness:.06});
 const buttonMat=new T.MeshStandardMaterial({color:0xf4d64b,roughness:.55});
 function mesh(geometry,material,x,y,z,rotation=0,name=''){
  const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.rotation.y=rotation;m.castShadow=true;m.receiveShadow=true;
  if(name)m.name=name;scene.add(m);registerStreetProp(m);return m
 }
 function addSignal(t,s,dir,label,bicycle=false){
  const [x,z]=at(t,s),y=yAt(x,z),face=Math.atan2(-dir*u,-dir*v);
  // Compact three-aspect housing mounted just outside the stop-line approach.
  mesh(new T.CylinderGeometry(.045,.06,2.48,10),poleMat,x,y+1.24,z,0,'Poteau alu · feu Marcelin '+label);
  mesh(new T.BoxGeometry(.34,.83,.23),housingMat,x,y+2.46,z,face,'Feu tricolore Marcelin '+label);
  mesh(new T.BoxGeometry(.4,.91,.045),housingMat,x-dir*u*.12,y+2.46,z-dir*v*.12,face);
  const lamps=[];
  for(let i=0;i<3;i++){
   const lamp=new T.Mesh(new T.SphereGeometry(.074,14,10),lensMats[i].clone());
   lamp.scale.z=.4;lamp.position.set(x-dir*u*.155,y+2.73-i*.25,z-dir*v*.155);lamp.rotation.y=face;
   lamp.name='Optique '+['rouge','ambre','verte'][i]+' Marcelin '+label;scene.add(lamp);registerStreetProp(lamp);lamps.push(lamp)
  }
  warneryLights.push({lamps,phase:-1});
  // Yellow pedestrian push button on the road-facing side of each pole.
  const bx=x-dir*u*.086,bz=z-dir*v*.086;
  mesh(new T.BoxGeometry(.17,.2,.11),buttonBoxMat,bx,y+1.03,bz,face,'Bouton jaune Marcelin '+label);
  mesh(new T.CircleGeometry(.052,14),buttonMat,bx-dir*u*.065,y+1.03,bz-dir*v*.065,face,'Poussoir Marcelin '+label);
  if(bicycle){
   const bikeMat=new T.MeshStandardMaterial({color:0xf0c933,roughness:.7});
   mesh(new T.BoxGeometry(.2,.22,.09),housingMat,x-v*.29,y+2.73,z+u*.29,face,'Petit signal vélo Marcelin');
   // Simple amber face; no pictogram text or branded detail.
   mesh(new T.CircleGeometry(.065,16),bikeMat,x-v*.29-u*.05,y+2.73,z+u*.29-v*.05,face,'Signal vélo jaune Marcelin')
  }
  addVerge([x,y,z],[x,y,z],.06,2.95)
 }
 // One signal for each direction, kept at the two outer edges by the stop lines.
 addSignal(-2.71,w*.5+.61,1,'sens est',true);
 addSignal(2.55,-(w*.5+.61),-1,'sens ouest');
 updateWarnery(0);

 // Three non-commercial abstract poster panels on the dark wall, s positif.
 const frameMat=new T.MeshStandardMaterial({color:0x252a2d,roughness:.78,metalness:.12});
 const blueMat=new T.MeshStandardMaterial({color:0x17344c,roughness:.88,side:T.DoubleSide});
 const greyMat=new T.MeshStandardMaterial({color:0x777d80,roughness:.9,side:T.DoubleSide});
 const roseMat=new T.MeshStandardMaterial({color:0xa75e73,roughness:.88,side:T.DoubleSide});
 const inkMat=new T.MeshStandardMaterial({color:0xd9d3c9,roughness:.9,side:T.DoubleSide});
 const mutedBlue=new T.MeshStandardMaterial({color:0x57778a,roughness:.9,side:T.DoubleSide});
 const mutedRose=new T.MeshStandardMaterial({color:0xd39aa6,roughness:.9,side:T.DoubleSide});
 const posterS=5.53;
 const stone=(t,h)=>{
  const [x,z]=at(t,posterS+.21);return [x,groundY(x,z)+h,z]
 };
 for(let j=0;j<15;j++){
  const t=-9+j*.86;
  beam(stone(t,.93),stone(t+.86,.93),.31,2.12,['#55504b','#555451','#504d48','#5a544f'][j%4]);
  beam(stone(t,2.03),stone(t+.86,2.03),.36,.09,'#817a6f');
  addVerge(stone(t,0),stone(t+.86,0),.155,2.08)
 }
 for(const [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
 const posters=[
  {t:1.38,bg:blueMat,accent:mutedRose},
  {t:-.28,bg:greyMat,accent:mutedBlue},
  {t:-1.94,bg:roseMat,accent:inkMat}
 ];
 for(let i=0;i<posters.length;i++){
  const q=posters[i],yaw=-a,[x,z]=at(q.t,posterS),y=yAt(x,z);
  const add=(geo,mat,tx,py,ds,name)=>{const [px,pz]=at(q.t+tx,posterS+ds);return mesh(geo,mat,px,y+py+.25,pz,yaw,name)};
  add(new T.BoxGeometry(1.28,1.63,.07),frameMat,0,.82,0,'Cadre sombre Marcelin '+(i+1));
  add(new T.BoxGeometry(1.13,1.48,.025),q.bg,0,.82,-.048,'Fond abstrait Marcelin '+(i+1));
  // Geometric, text-free color fields; each panel has a distinct composition.
  if(i===0){
   add(new T.BoxGeometry(.34,1.28,.012),q.accent,-.28,.82,-.067,'Aplat rose abstrait Marcelin');
   add(new T.CircleGeometry(.27,24),mutedBlue,.23,1.18,-.069,'Disque bleu abstrait Marcelin');
   add(new T.BoxGeometry(.72,.08,.012),inkMat,.17,.52,-.07,'Bande claire abstraite Marcelin')
  }else if(i===1){
   add(new T.CircleGeometry(.3,24),q.accent,-.22,1.07,-.069,'Disque bleu abstrait Marcelin');
   add(new T.BoxGeometry(.72,.12,.012),mutedRose,.2,.65,-.07,'Bande rose abstraite Marcelin');
   add(new T.BoxGeometry(.11,.48,.012),inkMat,.33,1.18,-.07,'Trait clair abstrait Marcelin')
  }else{
   add(new T.BoxGeometry(.85,.18,.012),q.accent,0,1.25,-.069,'Bande claire abstraite Marcelin');
   add(new T.CircleGeometry(.29,24),mutedBlue,-.2,.78,-.069,'Disque bleu abstrait Marcelin');
   add(new T.BoxGeometry(.58,.09,.012),inkMat,.22,.48,-.07,'Bande claire abstraite Marcelin')
  }
 }
}
