// Static, unbranded 12 m urban buses at the two station lay-bys.
// The footprint is registered in the walking and driving obstacle grid.
const busFleet=[];
function busMaterial(name,color,rough=.62,metal=0,opts={}){
 return new T.MeshStandardMaterial({name,color,roughness:rough,metalness:metal,...opts})
}
function busCreate(index,x,z){
 const heading=.095,rot=new T.Group();const gy=t=>groundY(x+t*sin(heading),z+t*cos(heading));
 rot.rotation.set(Math.atan2(gy(-3.7)-gy(3.7),7.4),heading,0,'YXZ');rot.position.set(x,(gy(-3.7)+gy(3.7))/2-.047,z);rot.name=index?'Bus urbain · Place de la Gare B':'Bus urbain · Place de la Gare A';scene.add(rot);
 const green=busMaterial('Vert sapin profond',0x154839,.49,.14),cream=busMaterial('Crème ivoire',0xd4c9aa,.63),rubber=busMaterial('Pneus caoutchouc',0x171b1c,.8),rim=busMaterial('Moyeux aluminium',0xaab2af,.32,.69),glass=busMaterial('Vitrage teinté',0x14252b,.27,.16,{transparent:true,opacity:.79,side:T.DoubleSide}),dark=busMaterial('Joints de vitre',0x202b2d,.56),seat=busMaterial('Tissu vert intérieur',0x35584a,.92),seatLight=busMaterial('Liserés de siège',0xb9a76c,.9),light=busMaterial('Feux',0xffdfa1,.27,.05,{emissive:0x654820,emissiveIntensity:.35}),tail=busMaterial('Feux arrière',0xb22420,.3,.05,{emissive:0x51130e,emissiveIntensity:.5}),screen=busMaterial('Afficheur LED',0x10160e,.85,0,{emissive:0x90762c,emissiveIntensity:.18});
 function add(g,mat,xx,yy,zz,name){const o=new T.Mesh(g,mat);o.position.set(xx,yy,zz);o.name=name||mat.name;o.castShadow=true;o.receiveShadow=true;rot.add(o);return o}
 function cube(mat,xx,yy,zz,w,h,d,name){return add(new T.BoxGeometry(w,h,d),mat,xx,yy,zz,name)}
 // Long rigid shell with separate, camera-facing window bands and a three-door interior.
 cube(cream,0,1.92,0,2.48,2.24,12.03,'Carrosserie crème');
 cube(green,0,.84,0,2.51,.87,12.12,'Bande basse vert sapin');
 cube(green,0,3.077,-.03,2.4,.105,11.92,'Bandeau de pavillon vert sapin');
 cube(green,0,2.91,-5.61,2.36,.19,.8,'Arrière vert sapin');
 // Wide dark glazing sits behind subtle green mullions. Clear door panes expose the seats.
 for(const side of [-1,1]){
  const sx=side*1.252;
  for(const [a,b] of [[-5.38,-3.72],[-3.15,-.86],[-.29,1.39],[2.02,3.25],[3.84,5.08]]){
   const mid=(a+b)/2,len=b-a;
   cube(glass,sx,2.34,mid,.028,.92,len,'Vitre latérale teintée');
   cube(dark,side*1.267,2.34,a,.025,.97,.045,'Montant de fenêtre');
   cube(dark,side*1.267,2.34,b,.025,.97,.045,'Montant de fenêtre');
   cube(cream,side*1.268,1.84,mid,.025,.105,len,'Appui de fenêtre crème')
  }
  for(const doorZ of [-3.57,1.63,5.38]){
   const near=doorZ>4.5?4.18:doorZ;
   for(const panelSide of [-1,1]){
    const center=near+panelSide*.465;
    cube(dark,side*1.269,2.325,center,.032,1.04,.868,'Encadrement vitré de porte');
    cube(glass,side*1.289,2.347,center,.019,.931,.72,'Porte coulissante vitrée');
    cube(cream,side*1.295,1.77,center,.035,.17,.8,'Bas de porte crème');
    cube(dark,side*1.306,2.34,center+panelSide*.42,.027,.95,.033,'Joint de porte');
    cube(seatLight,side*1.307,1.67,center+panelSide*.2,.025,.24,.036,'Poignée intérieure')
   }
   cube(dark,side*1.282,2.89,near,.055,.085,1.04,'Linteau de porte');
   cube(green,side*1.294,1.21,near,.044,.11,1.00,'Seuil de porte');
   cube(light,side*1.315,1.43,near,.022,.14,.34,'Signal lumineux de porte')
  }
  // Passenger seats in pairs, with upholstered backs and visible warm grab handles.
  for(const zc of [-2.98,-1.83,-.67,.49,2.48,3.55]){
    const ax=side*.74;
    cube(seat,ax,1.41,zc,.52,.2,.7,'Assise passager');
    cube(seat,ax,1.83,zc-.24,.51,.72,.16,'Dossier passager');
    cube(seatLight,side*1.02,1.5,zc-.25,.03,.49,.03,'Poignée de siège');
    cube(dark,side*.54,1.05,zc-.23,.04,.49,.045,'Pied de siège')
  }
  // Two wide, black side mirrors on reinforced stems.
  const mirror=side;
  let stem=cube(dark,mirror*1.36,2.55,5.59,.072,.06,.69,'Bras de rétroviseur');stem.rotation.x=-.13;
  cube(green,mirror*1.48,2.64,5.88,.18,.3,.48,'Coque rétroviseur vert');
  cube(glass,mirror*1.583,2.64,5.88,.025,.225,.36,'Miroir de rétroviseur');
  for(const wc of [-4.27,4.22]){
   const tire=add(new T.CylinderGeometry(.478,.478,.25,20,1),rubber,side*1.245,.535,wc,'Pneu du bus');tire.rotation.z=pi/2;
   const rimA=add(new T.CylinderGeometry(.303,.303,.267,16,1),rim,side*1.376,.535,wc,'Moyeu aluminium');rimA.rotation.z=pi/2;
   const center=add(new T.CylinderGeometry(.12,.12,.276,12,1),dark,side*1.382,.535,wc,'Cache moyeu');center.rotation.z=pi/2;
   for(let h=0;h<8;h++){
    const a=h*tau/8,bolt=add(new T.SphereGeometry(.026,6,5),seatLight,side*1.391,.535+.213*sin(a),wc+.213*cos(a),'Boulon de roue');bolt.castShadow=false
   }
   const arch=add(new T.TorusGeometry(.528,.075,7,22,pi),green,side*1.232,.535,wc,'Arche de roue');arch.rotation.set(0,pi/2,0)
  }
 }
 // Flush dark cab windscreen, divider and slanted front apron.
 cube(green,0,2.96,5.91,2.36,.22,.16,'Casquette de pare-brise');
 cube(glass,0,2.38,5.969,1.99,.92,.023,'Pare-brise panoramique');
 cube(dark,0,2.38,5.99,.052,.92,.018,'Séparation du pare-brise');
 cube(cream,0,1.28,6.04,2.29,.59,.14,'Façade crème avant');
 cube(green,0,.79,6.12,2.5,.45,.18,'Pare-chocs vert');
 for(const sx of [-.89,.89]){
  cube(light,sx,1.24,6.134,.39,.19,.07,'Projecteur avant');
  cube(dark,sx,1.53,6.132,.2,.055,.055,'Feu diurne')
 }
 cube(green,0,2.31,-6.02,2.4,1.07,.13,'Façade arrière verte');
 cube(glass,0,2.67,-6.094,1.65,.47,.025,'Vitre arrière');
 cube(tail,-.94,1.86,-6.102,.24,.44,.04,'Feu arrière');cube(tail,.94,1.86,-6.102,.24,.44,.04,'Feu arrière');
 // No registration characters on either blank Swiss-style plate.
 cube(dark,0,1.21,-6.105,.65,.2,.035,'Support de plaque arrière');cube(cream,0,1.21,-6.13,.6,.13,.02,'Plaque arrière vierge');
 cube(dark,0,1.21,6.139,.65,.2,.025,'Support de plaque avant');cube(cream,0,1.21,6.156,.6,.13,.019,'Plaque avant vierge');
 // Destination display: neutral transit text, with no operator or route branding.
 const board=canvas(768,112),ctx=board.getContext('2d');
 ctx.fillStyle='#090d0b';ctx.fillRect(0,0,768,112);
 ctx.strokeStyle='#33442a';ctx.lineWidth=5;ctx.strokeRect(3,3,762,106);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 64px ui-monospace,monospace';ctx.fillStyle='#ffd765';ctx.shadowColor='#ffba37';ctx.shadowBlur=11;ctx.fillText('MORGES  ·  GARE',384,57);
 const display=new T.CanvasTexture(board);display.colorSpace=T.SRGBColorSpace;display.anisotropy=4;
 const led=new T.Mesh(new T.PlaneGeometry(1.53,.222),new T.MeshBasicMaterial({map:display,toneMapped:false,side:T.DoubleSide}));
 led.position.set(0,2.985,6.011);rot.add(led);led.name='Affichage électronique de destination';
 cube(dark,0,2.845,6.012,1.63,.055,.045,'Cadre afficheur');
 for(const side of [-1,1]){
  cube(dark,side*.34,2.15,5.998,.09,.1,.025,'Essuie-glace');
  for(const zc of [-4.24,4.2]){
   const marker=add(new T.CylinderGeometry(.09,.11,.14,8),seatLight,side*1.29,1.51,zc,'Voyant latéral');marker.rotation.z=pi/2
  }
 }
 shadow(rot,3.1,12.9);
 // Merge static hull parts by finish. Windows remain a separate translucent draw.
 rot.updateMatrixWorld(true);
 const batches=new Map();
 for(const obj of [...rot.children]){
  if(!obj.isMesh||obj.material===shadowMat||obj.material.map)continue;
  obj.updateMatrix();
  let geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();geo.applyMatrix4(obj.matrix);
  if(!batches.has(obj.material))batches.set(obj.material,{position:[],normal:[],uv:[]});
  const into=batches.get(obj.material);
  for(const key of ['position','normal','uv']){const a=geo.getAttribute(key);if(a)into[key].push(...a.array)}
  rot.remove(obj);obj.geometry.dispose();geo.dispose()
 }
 for(const [mat,attrs] of batches){
  const geo=new T.BufferGeometry();for(const [key,arr] of Object.entries(attrs))if(arr.length)geo.setAttribute(key,new T.Float32BufferAttribute(arr,key==='uv'?2:3));
  geo.computeBoundingSphere();const mesh=new T.Mesh(geo,mat);mesh.name='Carrosserie agrégée · '+mat.name;mesh.castShadow=true;mesh.receiveShadow=true;rot.add(mesh)
 }
 // The game map uses north-up coordinates where local +Z points south.
 const h=.095,c=cos(heading),s=sin(heading),hl=6.34,hw=1.44;
 const footprint=[];for(const [lx,lz] of [[-hw,-hl],[hw,-hl],[hw,hl],[-hw,hl]])footprint.push(x+lx*c+lz*s,z-lx*s+lz*c);
 barrier(footprint,3.45);
 busFleet.push({root:rot,x,z,heading,length:12.68,width:2.88,footprint,seatCount:36});
}
busCreate(0,-177.82,-446.84);
busCreate(1,-164.95,-459.71);
// Close bus-occupied bays in the routing graph and keep only nodes reachable from the port.
for(let i=0;i<links.length;i++){
 let x=nodes[i*2],z=nodes[i*2+1];if(hypot(x+166,z+456)>55)continue;
 links[i]=links[i].filter(([j,d])=>{
  for(let s=0;s<=d+.5;s+=.5){
   let t=min(1,s/d),u=x+(nodes[j*2]-x)*t,v=z+(nodes[j*2+1]-z)*t;
   if(busFleet.some(b=>abs((u-b.x)*.995-(v-b.z)*.095)<2.39&&abs((v-b.z)*.995+(u-b.x)*.095)<7.37))return false
  }
  return true
 })
}
{
 const visited=new Set([nearest(35,42)]);
 for(let i of visited)for(let [j] of links[i])visited.add(j);
 for(let i=0;i<links.length;i++)if(!visited.has(i))links[i]=[];
 // Public drop-off for stops disconnected by a private driveway or fence.
 for(let stop of stops){
  let i=nearest(stop[1],stop[2]),x=nodes[2*i],z=nodes[2*i+1];
  if(hypot(stop[1]-x,stop[2]-z)>5){stop[1]=x;stop[2]=z}
 }
}
