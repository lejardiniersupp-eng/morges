// Public furniture and children's play equipment placed from OSM coordinates/areas.
// The bus-stop and car-park positions stay informational, so the props never block traffic.
const placeMeshes=[];
function placeInstances(geo,material,items,make){
 if(!items.length)return null;
 const mesh=new T.InstancedMesh(geo,material,items.length),m=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(1,1,1),v=new T.Vector3();
 items.forEach((item,i)=>{make(item,i,v,q,s);m.compose(v,q,s);mesh.setMatrixAt(i,m)});
 mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;
 scene.add(mesh);placeMeshes.push(mesh);return mesh
}
// Stop locations can denote the centre of a traffic lane. Keep their map points
// but move the visible posts to the verge, skipping ambiguous junctions.
const postAxes=publicAxes.concat(city.ways.filter(([k])=>k==='service'));
function roadsidePost(p){
 const near=nearestAxis(p.x,p.z,10,postAxes);
 if(!near||near.dist>=near.w*.5+.36)return [{...p,angle:p.angle??near?.a??0}];
 const nx=-sin(near.a),nz=cos(near.a);
 let side=nx*(p.x-near.x)+nz*(p.z-near.z)<0?-1:1;
 for(let sign of [side,-side])for(let offset of [.58,1.01,1.53]){
  let x=near.x+sign*nx*(near.w*.5+offset),z=near.z+sign*nz*(near.w*.5+offset);
  const other=nearestAxis(x,z,9,postAxes);
  if(other&&other.dist<other.w*.5+.32)continue;
  if(gardenBlocked(x,z,.16)||restrictedAccess(x,z,.16)||abs(groundY(x,z)-groundY(p.x,p.z))>1)continue;
  return [{...p,x,z,angle:near.a}]
 }
 return []
}
// Surveyed OSM shelters. Test the full 4.4 x 1.25 m footprint and an open
// pedestrian clearance on the front before adding any structure.
const shelterHouseBounds=city.houses.map(h=>{const p=h[1],xs=[],zs=[];for(let i=0;i<p.length;i+=2){xs.push(p[i]);zs.push(p[i+1])}return {p,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}});
function shelterHouseAt(x,z){
 for(const h of shelterHouseBounds){if(x<h.x0||x>h.x1||z<h.z0||z>h.z1)continue;let inside=false,p=h.p;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])inside=!inside;
  if(inside)return true
 }return false
}
function shelterPointFree(x,z){
 const axis=nearestAxis(x,z,12,postAxes);
 if(axis&&axis.dist<axis.w*.5+.16)return false;
 if(shelterHouseAt(x,z)||gardenBlocked(x,z,.18)||restrictedAccess(x,z,.18))return false;
 return true
}
function shelterClear(x,z,a,frontSide){
 const dx=cos(a),dz=sin(a),nx=-dz,nz=dx;
 for(let i=0;i<=6;i++)for(let j=0;j<=2;j++){
  const along=(i/6-.5)*4.4,across=(j/2-.5)*1.25;
  if(!shelterPointFree(x+dx*along+nx*across,z+dz*along+nz*across))return false
 }
 // Keep a continuous 0.85 m walk-through beyond the open face.
 for(let i=0;i<=6;i++){
  const along=(i/6-.5)*4.1,across=frontSide*(.625+.85);
  if(!shelterPointFree(x+dx*along+nx*across,z+dz*along+nz*across))return false
 }
 return true
}
function buildBusShelters(){
 const seen=[],built=[];
 for(const stop of verges.stops||[]){
  let [x,z,a,bench]=stop;if(hypot(x+359.95,z+800.12)<.5)continue; // abri La Tour
  if(seen.some(p=>hypot(x-p[0],z-p[1])<6))continue;
  let axis=nearestAxis(x,z,14,postAxes);if(a===null||a===undefined){if(!axis)continue;a=axis.a}
  const nx=-sin(a),nz=cos(a);let side=axis?Math.sign(nx*(x-axis.x)+nz*(z-axis.z)):1;if(!side)side=1;
  const options=[[x,z,-side]];
  if(axis){for(const s of [side])for(const gap of [axis.w*.5+1.85,axis.w*.5+2.25,axis.w*.5+2.7])options.push([axis.x+s*nx*gap,axis.z+s*nz*gap,-s])}
  let chosen=null;
  for(const [cx,cz,front] of options){if(shelterClear(cx,cz,a,front)){chosen=[cx,cz,front];break}}
  if(!chosen)continue;
  const [cx,cz,front]=chosen,back=-front,dx=cos(a),dz=sin(a),px=-dz,pz=dx,y=groundY(cx,cz);
  const at=(along,across,h)=>[cx+dx*along+px*across,y+h,cz+dz*along+pz*across];
  const corners=[[-2.2,-.625],[2.2,-.625],[2.2,.625],[-2.2,.625]];
  for(const [u,v] of corners)pole(at(u,v,0),2.28,.075,'#3f484a');
  for(let side of [-1,1])beam(at(-2.2,side*.625,2.25),at(2.2,side*.625,2.25),.075,.07,'#414a4b');
  beam(at(-2.2,-.625,2.25),at(-2.2,.625,2.25),.075,.07,'#414a4b');
  beam(at(2.2,-.625,2.25),at(2.2,.625,2.25),.075,.07,'#414a4b');
  // Roof panel is a single lightly tinted flat pane; both ends remain open.
  const roof=[],a0=at(-2.16,-.59,2.29),a1=at(2.16,-.59,2.29),a2=at(2.16,.59,2.29),a3=at(-2.16,.59,2.29);
  for(const p of [a0,a1,a2,a0,a2,a3])roof.push(...p);
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(roof,3));rg.computeVertexNormals();
  const rm=new T.MeshStandardMaterial({color:0x8faeaa,transparent:true,opacity:.56,roughness:.32,side:T.DoubleSide,depthWrite:false});
  const roofMesh=displayBlock(rg,rm);roofMesh.name='Abri de bus vitré';roofMesh.castShadow=false;
  // Rear glazing only, with an open front and no return panels at the ends.
  const glass=[],g0=at(-2.14,back*.59,.78),g1=at(2.14,back*.59,.78),g2=at(2.14,back*.59,2.13),g3=at(-2.14,back*.59,2.13);
  for(const p of [g0,g1,g2,g0,g2,g3])glass.push(...p);
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(glass,3));gg.computeVertexNormals();
  const gm=new T.MeshStandardMaterial({color:0x9cb6b2,transparent:true,opacity:.32,roughness:.24,side:T.DoubleSide,depthWrite:false});
  const glassMesh=displayBlock(gg,gm);glassMesh.name='Paroi arrière vitrée de l’abri';glassMesh.castShadow=false;
  addVerge(at(-2.14,back*.59,0),at(2.14,back*.59,0),.068,2.13);
  if(bench){
   for(let k=0;k<3;k++)beam(at(-1.9,back*(.43-k*.13),.47),at(1.9,back*(.43-k*.13),.47),.075,.055,['#8b6543','#9a704b','#79573c'][k]);
   for(let u of [-1.55,1.55])pole(at(u,back*.08,0),.43,.045,'#485052');
  }
  shelterSpots.push([cx,cz]);seen.push([x,z]);built.push({x:cx,z:cz,a});
 }
 return built
}
const busShelters=buildBusShelters();
for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
const busPosts=places.bus.filter(p=>![21788160190,21788160210,3320904860,139732163020].includes(p.id)&&!stationArea(p.x,p.z)&&!shelterSpots.some(s=>hypot(p.x-s[0],p.z-s[1])<3.2)).flatMap(roadsidePost).map(p=>({...p,angle:nearestAxis(p.x,p.z,14,postAxes)?.a||0}));
const busPoleMat=new T.MeshStandardMaterial({color:0x4b5660,metalness:.56,roughness:.41});
const busBoardCanvas=canvas(256,348),busBoardContext=busBoardCanvas.getContext('2d');
busBoardContext.fillStyle='#183665';busBoardContext.fillRect(0,0,256,348);
busBoardContext.strokeStyle='#ffffff';busBoardContext.lineWidth=10;busBoardContext.strokeRect(9,9,238,330);
busBoardContext.fillStyle='#ffffff';busBoardContext.beginPath();busBoardContext.roundRect(68,42,120,120,18);busBoardContext.fill();
busBoardContext.fillStyle='#183665';busBoardContext.fillRect(82,59,92,49);busBoardContext.fillRect(82,117,92,21);
busBoardContext.fillStyle='#ffffff';busBoardContext.beginPath();busBoardContext.arc(92,150,10,0,Math.PI*2);busBoardContext.arc(164,150,10,0,Math.PI*2);busBoardContext.fill();
busBoardContext.strokeStyle='#ffffff';busBoardContext.lineWidth=8;busBoardContext.beginPath();busBoardContext.arc(71,224,25,0,Math.PI*2);busBoardContext.stroke();
busBoardContext.beginPath();busBoardContext.moveTo(71,224);busBoardContext.lineTo(71,207);busBoardContext.moveTo(71,224);busBoardContext.lineTo(84,231);busBoardContext.stroke();
for(let i=0;i<3;i++){busBoardContext.fillStyle='#ffffff';busBoardContext.beginPath();busBoardContext.arc(113,202+i*24,4,0,Math.PI*2);busBoardContext.fill();busBoardContext.fillRect(126,198+i*24,82,8)}
const busTexture=new T.CanvasTexture(busBoardCanvas);busTexture.colorSpace=T.SRGBColorSpace;
placeInstances(new T.CylinderGeometry(.036,.048,2.4,8),busPoleMat,busPosts,(p,i,v,q,s)=>v.set(p.x,groundY(p.x,p.z)+1.2,p.z));
placeInstances(new T.BoxGeometry(.53,.74,.065),new T.MeshStandardMaterial({map:busTexture,roughness:.85}),busPosts,(p,i,v,q,s)=>{v.set(p.x,groundY(p.x,p.z)+2.02,p.z);q.setFromAxisAngle(new T.Vector3(0,1,0),-(p.angle||0))});
places.bus=places.bus.filter(p=>!stationArea(p.x,p.z)).concat(stationIslands.map(({p,id})=>({
 x:p.reduce((s,q)=>s+q[0],0)/p.length,z:p.reduce((s,q)=>s+q[1],0)/p.length,id:'gare-'+id
})));
// A tiny abstract parking marker, without operator/company name or commercial logos.
const parkCard=canvas(240,240),parkCtx=parkCard.getContext('2d');
parkCtx.fillStyle='#174d7e';parkCtx.fillRect(0,0,240,240);parkCtx.strokeStyle='#f2f4ef';parkCtx.lineWidth=12;parkCtx.strokeRect(6,6,228,228);
parkCtx.fillStyle='white';parkCtx.font='bold 182px Arial';parkCtx.textAlign='center';parkCtx.textBaseline='middle';parkCtx.fillText('P',120,125);
const parkTex=new T.CanvasTexture(parkCard);parkTex.colorSpace=T.SRGBColorSpace;
const pSigns=places.parking.filter(p=>p.area<120).flatMap(roadsidePost);
placeInstances(new T.CylinderGeometry(.037,.052,1.9,8),busPoleMat,pSigns,(p,i,v,q,s)=>v.set(p.x,groundY(p.x,p.z)+.95,p.z));
placeInstances(new T.BoxGeometry(.61,.61,.07),new T.MeshStandardMaterial({map:parkTex,roughness:.79}),pSigns,(p,i,v,q,s)=>v.set(p.x,groundY(p.x,p.z)+1.9,p.z));
// Parking footprints that carry an area are drawn with lightly painted bays at their actual perimeter.
let bayVertices=[];
function bayQuad(x,z,a,len,width,y,color){
 const dx=cos(a),dz=sin(a),nx=-dz, nz=dx;
 const points=[[0,0],[len,0],[len,width],[0,width]];
 for(let id of [0,1,2,0,2,3]){
  const [along,across]=points[id];bayVertices.push(x+dx*along+nx*across,y,z+dz*along+nz*across);
  bayVertices.push(...color)
 }
}
for(let p of places.parking)if(!mesures.jeux&&p.poly?.length>=6&&p.area>100){
 let xs=[],zs=[];for(let i=0;i<p.poly.length;i+=2){xs.push(p.poly[i]);zs.push(p.poly[i+1])}
 let x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2,spanX=Math.max(...xs)-Math.min(...xs),spanZ=Math.max(...zs)-Math.min(...zs);
 // Use paint along the long sides only. Small lots and underground footprints receive signs instead.
 if(Math.min(spanX,spanZ)<5||Math.max(spanX,spanZ)>140)continue;
 let angle=spanX>spanZ?0:pi/2,len=Math.max(spanX,spanZ),y=groundY(x,z)+.038,count=Math.min(12,Math.floor(len/3));
 for(let i=0;i<count;i++){
  let along=(i+.5)*len/count-len/2,px=x+cos(angle)*along-.8*sin(angle),pz=z+sin(angle)*along+.8*cos(angle);
  bayQuad(px,pz,angle,2.7,.04,y,[.91,.87,.72]);
  bayQuad(px,pz,angle+pi/2,1.55,.04,y,[.91,.87,.72])
 }
}
if(bayVertices.length){
 const g=new T.BufferGeometry(),positions=[],colors=[];
 for(let i=0;i<bayVertices.length;i+=6){positions.push(...bayVertices.slice(i,i+3));colors.push(...bayVertices.slice(i+3,i+6))}
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));
 mesh.name='Repères de stationnement';mesh.receiveShadow=true;scene.add(mesh);placeMeshes.push(mesh)
}
const playgrounds=places.playground.filter(p=>p.area>8&&!mesures.jeux);
const playVertices=[],playColors=[];
function addPlayBox(x,y,z,w,h,d,color,angle=0){
 let g=new T.BoxGeometry(w,h,d),mat=new T.Matrix4().makeRotationY(angle).setPosition(x,y+h/2,z),pos=g.attributes.position,col=new T.Color(color);
 for(let i=0;i<pos.count;i++){
  const v=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(mat);
  playVertices.push(v.x,v.y,v.z);playColors.push(col.r,col.g,col.b)
 }
 g.dispose()
}
for(let item of playgrounds){
 const x=item.x,z=item.z,gy=groundY(x,z),a=(item.id%17)*.37,wide=clamp(Math.sqrt(item.area)*.24,1.3,4.2);
 // A compact swing-and-slide motif on the mapped play area, made from simple robust surfaces.
 for(let side of [-.55,.55])addPlayBox(x+cos(a)*side*wide,gy+.08,z+sin(a)*side*wide,.105,1.78,.105,'#566158',a);
 addPlayBox(x,gy+1.72,z,wide*1.28,.095,.095,'#956e48',a);
 for(let seat of [-.27,.27]){
  const sx=x+cos(a)*wide*seat,sz=z+sin(a)*wide*seat;
  addPlayBox(sx,gy+.72,sz,.035,.84,.035,'#413d38',a);
  addPlayBox(sx,gy+.28,sz,.56,.105,.27,seat<0?'#c44332':'#e3b84a',a)
 }
 const bx=x-sin(a)*wide*.58,bz=z+cos(a)*wide*.58;
 addPlayBox(bx,gy+.65,bz,.16,.12,.16,'#526078',a);
 addPlayBox(bx+cos(a)*wide*.24,gy+.38,bz+sin(a)*wide*.24,.62,.075,.52,'#e3b84a',a);
 addPlayBox(bx+cos(a)*wide*.39,gy+.22,bz+sin(a)*wide*.39,.62,.075,.52,'#557c9c',a);
 addPlayBox(bx+cos(a)*wide*.57,gy+.15,bz+sin(a)*wide*.57,.62,.075,.52,'#557c9c',a);
 addPlayBox(x+sin(a)*wide*.58,gy+.25,z-cos(a)*wide*.58,.91,.16,.23,'#74563c',a);
 addPlayBox(x+sin(a)*wide*.58,gy+.50,z-cos(a)*wide*.58,.91,.08,.23,'#b88855',a)
}
if(playVertices.length){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(playVertices,3));g.setAttribute('color',new T.Float32BufferAttribute(playColors,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.83}));mesh.name='Aires de jeux';mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);placeMeshes.push(mesh)
}
function drawPlaceMap(c){
 c.save();c.lineJoin=c.lineCap='round';
 for(const p of places.parking){
  c.fillStyle='#174d7e';c.strokeStyle='#f6f3eb';c.lineWidth=2.7;
  c.beginPath();c.arc(p.x,p.z,11,0,tau);c.fill();c.stroke();c.fillStyle='white';
  c.font='bold 14px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('P',p.x,p.z)
 }
 for(const p of places.bus){
  c.fillStyle='#183665';c.strokeStyle='white';c.lineWidth=2.5;c.beginPath();c.arc(p.x,p.z,9,0,tau);c.fill();c.stroke();
  c.fillStyle='white';c.font='bold 12px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('B',p.x,p.z)
 }
 for(const p of places.playground){
  c.fillStyle='#e1aa3a';c.strokeStyle='#ffffff';c.lineWidth=2.5;c.beginPath();c.arc(p.x,p.z,8.5,0,tau);c.fill();c.stroke()
 }
 c.restore()
}

