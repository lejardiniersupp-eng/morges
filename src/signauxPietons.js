// Panneaux présents sur les panoramas de la route du Molliau,
// du chemin des Noyers et du chemin du Saux. Déports estimés au bord du trottoir.
{
 const tile=canvas(256),c=tile.getContext('2d');
 c.fillStyle='#e7e8de';c.fillRect(0,0,256,256);
 c.fillStyle='#15549c';c.fillRect(6,6,244,244);
 c.fillStyle='#fffdf0';c.beginPath();c.moveTo(128,21);c.lineTo(238,218);c.lineTo(18,218);c.fill();
 c.fillStyle=c.strokeStyle='#191c1d';
 for(let i=0;i<5;i++){
  let x=56+i*36;c.beginPath();c.moveTo(x,192);c.lineTo(x+14,192);c.lineTo(x+12+(i-2)*5,208);c.lineTo(x-4+(i-2)*5,208);c.fill()
 }
 c.beginPath();c.arc(135,93,11.5,0,tau);c.fill();
 c.lineJoin=c.lineCap='round';
 for(const [size,path] of [[10,[[91,142],[111,132],[129,111],[154,128],[161,148]]],[17,[[129,112],[119,146]]],[12,[[97,184],[119,146],[149,181]]]]){
  c.lineWidth=size;c.beginPath();for(let q of path)c.lineTo(...q);c.stroke()
 }
 const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const sign=new T.MeshStandardMaterial({map,roughness:.75}),metal=new T.MeshStandardMaterial({color:'#737a7e',roughness:.6});
 const plate=new T.BoxGeometry(.6,.6,.045),front=new T.PlaneGeometry(.6,.6);
 for(let [id,t,d,side] of [[24,-2.64,4.69,1],[50,1.96,2.93,-1],[50,-2.05,3.18,1],[59,2.8,-4.61,1],['centreVillage',2.75,-3.97,1],[3,-2.51,3.09,1],[3,2.55,3.05,-1],[7,1.8,5.09,-1],[10,-2.28,3.34,1],[10,2.07,3.29,-1],[174,-2.39,4.28,1],[172,-2.4,9.7,1],[181,-2.5,9.9,1],[176,-2.5,3.3,1],[156,2.69,4.94,-1],['warnery',2.43,3.98,1],['cart',2.28,3.37,-1],['cart',-2.4,3.48,1],['noyers',-.86,3.56,-1]]){
  const p=passagePoints.find(q=>id==='centreVillage'?hypot(q.x+1606.58,q.z-16.16)<1.68:id==='cart'?hypot(q.x+199.93,q.z+706.72)<.4:id==='noyers'?hypot(q.x+1493.76,q.z-743.56)<.4:id==='warnery'?hypot(q.x+625.14,q.z+515.85)<.6:q.source===id);
  if(!p)continue;
  const u=cos(p.a),v=sin(p.a),x=p.x+u*t-v*d*side,z=p.z+v*t+u*d*side,y=groundY(x,z);
  const dir=id===50?1:side>0?-1:1;
  pole([x,y,z],2.065,.061,'#828d8c');addVerge([x,y,z],[x,y,z],.043,2.65);
  for(let f of [0,1]){
   let m=new T.Mesh(f?front:plate,f?sign:metal);
   m.position.set(x+u*dir*f*.026,y+2.36,z+v*dir*f*.026);m.rotation.y=Math.atan2(u*dir,v*dir);
   m.name='Signal de passage pour piétons';scene.add(m);registerStreetProp(m)
  }
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
