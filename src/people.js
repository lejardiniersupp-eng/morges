const humanSource=walker.scene;
humanSource.updateMatrixWorld(true);
let dims=new T.Box3().setFromObject(humanSource,true);
const avatarScale=1.81/(dims.max.y-dims.min.y);
const modelHeight=dims.max.y-dims.min.y;
const clips=Object.fromEntries(walker.animations.map(clip=>{
 for(let track of clip.tracks)if(track.name==='Hips.position'){
  const keys=track.values,n=keys.length;
  for(let j of [0,2]){
   let v=keys[n-3+j]-keys[j];
   for(let i=0;i<n;i+=3)keys[i+j]-=v*i/(n-3)
  }
 }
 return [clip.name,clip]
}));
function person(player,id=0){
 if(player&&EN)return habitantEnLigne();
 const g=pivot(scene),rig=cloneActor(player?humanSource:bystander.scene);
 const personScale=avatarScale*(player?1:.91+(id%7)*.026),bodyWidth=player?1:[.94,1.04,.98,1.08,.92,1.01,.96][id%7];
 g.add(rig);rig.rotation.y=pi;rig.scale.set(personScale*bodyWidth,personScale,personScale);rig.position.y=-dims.min.y*personScale;
 const mixer=new T.AnimationMixer(rig);
 let walk=mixer.clipAction(clips.walk),run=mixer.clipAction(clips.run);
 const stand=clips.walk.clone();stand.name='rest';
 const still=mixer.clipAction(stand);
 still.play();still.time=stand.duration*.035;still.paused=true;
 walk.play();run.play();walk.time=id*.113;run.weight=0;
 rig.traverse(o=>{
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
  o.material=o.material.clone();o.material.envMapIntensity=.48;
  if(!player){
   // The whole person shares one atlas. Limit the tint to garment vertices.
   o.geometry=o.geometry.clone();
   const position=o.geometry.attributes.position,colors=[];
   const shirt=[[.52,1.65,2.27],[2.25,.56,.24],[.73,1.4,1.12],[2.85,1.82,.69],[1.92,1.96,2.1],[1.7,.47,1.08],[.26,.48,.61]][id%7];
   for(let i=0;i<position.count;i++){
    const y=position.getY(i),x=abs(position.getX(i));
    const fabric=y>.89&&y<1.49&&x<.235&&!(y>1.4&&x<.094);
    const stripe=id%3===0&&y>1.22&&y<1.275;
    colors.push(...(fabric?(stripe?[2.3,2.3,2.35]:shirt):[1,1,1]))
   }
   o.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));o.material.vertexColors=true;
  }
 });
 if(!player){
  // The GLB armature is in centimetres. Remove the rest-axis rotation and restore metres locally.
  rig.updateMatrixWorld(true);
  function mount(name){
   const bone=rig.getObjectByName(name);if(!bone)return null;
   const pivot=new T.Group();bone.add(pivot);
   pivot.quaternion.copy(bone.getWorldQuaternion(new T.Quaternion())).invert().multiply(rig.getWorldQuaternion(new T.Quaternion()));
   pivot.scale.setScalar(100);
   return pivot
  }
  const head=mount('Head'),spine=mount('Spine');
  const accessory=(parent,geo,color,x,y,z)=>{if(!parent)return;let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.79}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m)};
  const h=modelHeight;
  if(head){
   let style=id%6,hatColor=[0x33495c,0x865a49,0x4e6353,0x665677,0x9b7443,0x39444b][style];
   if(style===0){accessory(head,new T.CylinderGeometry(h*.052,h*.06,h*.07,10),hatColor,0,h*.105,0);accessory(head,new T.BoxGeometry(h*.17,h*.014,h*.10),hatColor,0,h*.072,h*.045)}
   else if(style===1)accessory(head,new T.SphereGeometry(h*.073,10,7),hatColor,0,h*.08,-h*.012);
   else if(style===2){let band=new T.Mesh(new T.TorusGeometry(h*.072,h*.011,6,14),new T.MeshStandardMaterial({color:hatColor,roughness:.72}));band.rotation.x=pi/2;band.position.y=h*.025;head.add(band)}
   else if(style===3)accessory(head,new T.SphereGeometry(h*.052,9,7),hatColor,0,-h*.015,-h*.085);
   else if(style===4){for(let side of [-1,1])accessory(head,new T.SphereGeometry(h*.024,8,6),hatColor,side*h*.079,h*.005,0)}
   else {let cap=new T.Mesh(new T.CylinderGeometry(h*.058,h*.063,h*.065,10),new T.MeshStandardMaterial({color:hatColor,roughness:.84}));cap.position.set(0,h*.095,0);head.add(cap)}
  }
  if(spine&&id%3!==1){let bag=new T.Mesh(new T.BoxGeometry(h*.164,h*.201,h*.071),new T.MeshStandardMaterial({color:[0x536b67,0x795d49,0x4b5668][id%3],roughness:.9}));bag.position.set(0,-h*.05,-h*.088);bag.castShadow=true;spine.add(bag)}
 }
 shadow(g,1.23,.81);
 let then=0;
 return {g,pose(x,z,a,t,pace,yOverride){
  g.position.set(x,player?playerLevel:(Number.isFinite(yOverride)?yOverride:groundY(x,z)),z);g.rotation.y=-a;
  let v=player?abs(speed):max(0,pace??0),blend=clamp((v-2.35)/1.85,0,1),moving=min(1,v/.82);
  run.weight=moving*blend;walk.weight=moving-run.weight;still.weight=1-moving;
  walk.timeScale=clamp(v/1.35,.28,1.55);run.timeScale=clamp(v/4.8,.74,1.33);
  mixer.update(clamp(elapsed-then,0,.1));then=elapsed;
  rig.position.y=-dims.min.y*personScale+.005*sin(elapsed*3)*(1-moving)
 }}
}
function placeCar(g,x,z,a,y){
 const ux=sin(a),uz=-cos(a),front=level(x+ux*1.39,z+uz*1.39,y),back=level(x-ux*1.39,z-uz*1.39,y);
 const right=level(x-uz*.85,z+ux*.85,y),left=level(x+uz*.85,z-ux*.85,y);
 const pitch=clamp(Math.atan2(front-back,2.78),-.3,.3);
 const roll=clamp(Math.atan2(right-left,1.7),-.17,.17);
 g.position.set(x,clamp((front+back)/2,y-.1,y+.18)+.032,z);
 g.rotation.set(pitch,-a,roll,'YXZ')
}
