const paints=['#ee382b','#079998','#ebad32','#2663bb','#f6efdc','#543369','#f07637','#193c50'];
const dark='#182638',rubber='#1a2030',cream='#fff6dd',glass='#24445c';
const surfaces=new Map(),boxGeo=new T.BoxGeometry(),orbGeo=new T.SphereGeometry(1,14,10);
function part(parent,g,color,x,y,z){
 if(!surfaces.has(color))surfaces.set(color,new T.MeshPhongMaterial({color,shininess:27,specular:0x292929}));
 let o=new T.Mesh(g,surfaces.get(color));o.position.set(x,y,z);parent.add(o);return o
}
function box(b,c,x,y,z,w,h,d){
 const m=part(b,boxGeo,c,x,y,z);m.scale.set(w,h,d);return m
}
function oval(b,c,x,y,z,w,h,d){
 let o=part(b,orbGeo,c,x,y,z);o.scale.set(w,h,d);return o
}
function pivot(parent,x=0,y=0,z=0){let p=new T.Group();p.position.set(x,y,z);parent.add(p);return p}
function blankPlate(id){
 let cv=canvas(512,128),c=cv.getContext('2d');
 c.fillStyle='#faf9f5';c.fillRect(0,0,512,128);c.strokeStyle='#929696';c.lineWidth=4;c.strokeRect(2,2,508,124);
 if(id%8===1||id%8===7){
  c.fillStyle='#234e9c';c.fillRect(5,5,70,118);c.fillStyle='#fff';
  c.fillStyle='#ffd947';for(let i=0;i<12;i++){let a=i*tau/12;c.beginPath();c.arc(40+21*cos(a),39+21*sin(a),2.55,0,tau);c.fill()}
  c.textAlign='center';c.font='bold 40px Arial';c.fillStyle='#fff';c.fillText('F',40,109);
  c.fillStyle='#234e9c';c.fillRect(443,5,64,118);
  for(let [x,color] of [[453,'#1545a5'],[468,'#ffffff'],[483,'#ee263d']]){c.fillStyle=color;c.fillRect(x,18,15,32)}
 }else{
  const shield=(x,paint)=>{
   c.save();c.translate(x,16);c.beginPath();c.moveTo(-39,0);c.lineTo(39,0);c.lineTo(39,54);c.quadraticCurveTo(38,82,0,96);c.quadraticCurveTo(-38,82,-39,54);c.closePath();
   c.save();c.clip();c.fillStyle='white';c.fillRect(-40,0,80,96);paint();c.restore();c.strokeStyle='#27323a';c.lineWidth=3;c.stroke();c.restore()
  };
  shield(54,()=>{c.fillStyle='#d7212c';c.fillRect(-40,0,80,96);c.fillStyle='white';c.fillRect(-8,12,16,58);c.fillRect(-28,33,56,16)});
  const region=['VD','F','JU','VD','JU','VD','JU','F'][id%8];
  c.fillStyle='#242a30';c.font='bold 53px Arial';c.fillText(region,107,85);
  shield(458,()=>{
   if(region==='VD'){
    c.fillStyle='#179351';c.fillRect(-42,46,84,54);c.fillStyle='#bd9129';c.textAlign='center';c.font='bold 12px Arial';c.fillText('LIBERTÉ',0,15);c.fillText('ET PATRIE',0,34)
   }else{
    c.fillStyle='#db1c30';for(let i=0;i<7;i+=2)c.fillRect(0,i*96/7,40,96/7+.48);
    c.beginPath();c.arc(-19,24,12,-.5,pi*1.45);c.lineTo(-25,50);c.lineTo(-14,78);c.lineTo(-9,50);c.lineTo(-12,30);c.fill()
   }
  });
 }
 let texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture
}
const blobMap=canvas(96),brush=blobMap.getContext('2d'),fade=brush.createRadialGradient(48,48,10,48,48,48);
fade.addColorStop(0,'#100f0daa');fade.addColorStop(.6,'#09080547');fade.addColorStop(1,'#06050400');
brush.fillStyle=fade;brush.fillRect(0,0,96,96);
const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(blobMap),transparent:true,depthWrite:false});
function shadow(group,w,h){
 let o=new T.Mesh(new T.PlaneGeometry(w,h),shadowMat);o.rotation.x=-pi/2;o.position.y=.027;group.add(o)
}
// Combine rigid parts of each model into one draw call.
function batch(group){
 let pos=[],nor=[],col=[];
 for(let o of [...group.children]){
  // Keep the tiny reflective texture atlas on the plate as a standalone draw.
  if(!o.isMesh||o.material===shadowMat||o.material.map)continue;
  o.updateMatrix();
  let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  g.applyMatrix4(o.matrix);
  pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);
  for(let i=0;i<g.attributes.position.count;i++)col.push(...o.material.color.toArray());
  group.remove(o);g.dispose()
 }
 let geom=new T.BufferGeometry();
 for(let [key,a] of [['position',pos],['normal',nor],['color',col]])geom.setAttribute(key,new T.Float32BufferAttribute(a,3));
 let mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.39,roughness:.23,envMapIntensity:.68}));mesh.castShadow=true;group.add(mesh)
}
function vehicle(id){
 let g=new T.Group(),m=pivot(g),paint=paints[id],sport=id%3===0,van=id%3===1,H=van?1.66:sport?1.34:1.49;
 shadow(g,3.45,6.65);
 function shell(color,y,w,n,t,y2,w2,n2,t2){
  let layer=(h,r,a,b)=>[[-r+.16,h,a],[r-.16,h,a],[r,h,a+.24],[r,h,b-.24],[r-.16,h,b],[-r+.16,h,b],[-r,h,b-.24],[-r,h,a+.24]];
  let v=layer(y,w,n,t).concat(layer(y2,w2,n2,t2)),idx=[];
  for(let j=0;j<8;j++){let k=(j+1)%8;idx.push(j,k,j+8,k,k+8,j+8);if(j>0&&j<7)idx.push(8,9+j,8+j)}
  let shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));shape.setIndex(idx);
  shape=shape.toNonIndexed();shape.computeVertexNormals();part(m,shape,color,0,0,0)
 }
 shell(rubber,.17,.86,-2.09,2.09,.39,.92,-2.14,2.14);
 shell(paint,.32,.93,-2.16,2.16,.81,.925,-2.11,2.1);
 shell(paint,.81,.93,-2.11,2.1,.94,.86,-1.8,1.89);
 shell(glass,.94,.836,-1.3,van?1.83:1.64,H-.075,.71,-.57,van?1.53:1.03);
 shell(paint,H-.077,.73,-.59,van?1.56:1.06,H,.68,-.49,van?1.46:.96);
 box(m,dark,0,.55,-2.16,.81,.21,.055);
 box(m,dark,0,.68,2.14,1.53,.21,.055);
 // Blank regional identifier plates. No registration numbers or names.
 for(let z of [-2.18,2.18]){
  box(m,'#16232b',0,.48,z,.574,.157,.045);
  const tex=blankPlate(id),plate=new T.Mesh(new T.PlaneGeometry(.534,.126),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
  plate.position.set(0,.48,z+(z<0?-.027:.027));if(z<0)plate.rotation.y=pi; m.add(plate)
 }
 for(let s of [-1,1]){
  box(m,'#fff5ba',.623*s,.69,-2.155,.39,.16,.065);
  box(m,'#a90b17',.6*s,.69,2.175,.42,.137,.045);
  for(let j=0;j<3;j++)box(m,'#ff4f39',(.476+.117*j)*s,.69,2.201,.078,.088,.012);
  box(m,'#333436',.92*s,.38,0,.041,.105,1.98);
  box(m,'#a8a5a1',.7*s,.231,2.146,.241,.13,.1);
  box(m,'#15181b',.7*s,.231,2.205,.202,.09,.021);
  box(m,'#36393b',.933*s,.63,0,.006,.405,.017);
  box(m,dark,s*.931,.788,.45,.033,.06,.25);
  box(m,paint,s*.966,.99,-.72,.225,.14,.18);
  box(m,dark,s*.778,(H+.87)/2,.184,.05,H-.99,.095).rotation.z=s*.24;
  if(sport){
   box(m,cream,s*.25,H+.006,.21,.13,.012,1.36);
   box(m,dark,s*.59,1,1.8,.078,.235,.1)
  }
  for(let z of [-1.39,1.39]){
   let wheel=part(m,new T.CylinderGeometry(.355,.355,.236,20),rubber,s*.868,.365,z);
   wheel.rotation.z=pi/2;
   part(m,new T.CylinderGeometry(.221,.221,.02,16),'#bfc8cd',s*.993,.365,z).rotation.z=pi/2;
   part(m,new T.CylinderGeometry(.18,.18,.025,18),dark,s*1.006,.365,z).rotation.z=pi/2;
   for(let b=0;b<5;b++)box(m,'#939ba1',s*1.021,.365,z,.014,.028,.361).rotation.x=b*pi/5
  }
 }
 // Simple seats, console, steering column and wheel visible through the glass.
 for(let side of [-1,1]){
  box(m,'#27333c',side*.4,.65,.64,.53,.23,.77);
  box(m,'#303a43',side*.4,.92,.35,.47,.77,.19);
  for(let d of [-.1,.07,.24])box(m,'#687178',side*.4,.58,d,.3,.022,.05)
 }
 box(m,'#202a31',0,.78,-.67,.82,.18,.58);
 box(m,'#536068',0,.9,-.63,.53,.07,.28);
 box(m,'#c2a55e',0,.886,-.485,.13,.028,.035);
 const steering=part(m,new T.TorusGeometry(.215,.035,6,22),'#141b20',-.49,.98,-.92);
 steering.rotation.y=.12;
 box(m,'#abb1b1',-.49,.98,-.915,.035,.34,.045);
 box(m,'#abb1b1',-.49,.98,-.915,.34,.035,.045);
 if(sport)box(m,dark,0,1.101,1.85,1.77,.07,.28);
 batch(m);return g
}
function sportsCar(){
 let root=new T.Group(),auto=sports.scene;
 root.add(auto);auto.rotation.y=pi;auto.position.z=.23;auto.scale.set(.88,1.06,1);
 auto.traverse(o=>{
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=true;
  for(let m of Array.isArray(o.material)?o.material:[o.material]){
   m.emissive.set(0x000000);
   if(m.name.startsWith('Tire')){m.color.set(0x232327);m.roughness=.77}
   if(m.name.startsWith('Rim')){m.color.set(m.name==='Rim1'?0x404346:0x97999c);m.roughness=.34}
   if(m.name==='Brakelight'){m.color.set(0x991222);m.emissive.set(0xe02b12)}
   if(m.name==='Headlight')m.emissive.set(0xfff2e3);
   if(m.name.includes('Paint 1')){m.color.set(0xb62618);m.roughness=.29;m.metalness=.63}
   if(m.name.includes('Paint 2'))m.color.set(0x271f1e);
   m.envMapIntensity=.75
  }
 });shadow(root,3.04,6);
 let texture=blankPlate(0);
 for(let z of [-2.185,2.185]){let panel=new T.Mesh(new T.PlaneGeometry(.53,.133),new T.MeshBasicMaterial({map:texture,toneMapped:false}));panel.position.set(0,.48,z);if(z<0)panel.rotation.y=pi;root.add(panel)}
 box(root,'#172126',0,.48,2.116,.565,.17,.129);
 return root
}
const autos=paints.map((_,i)=>vehicle(i));
const focusAuto=sportsCar();scene.add(focusAuto);
