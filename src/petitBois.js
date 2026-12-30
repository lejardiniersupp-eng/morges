// Petit-Bois roundabout island, fitted inside the mapped primary carriageway ring.
// Ring axis radius is about 8.5–9.4 m; the mapped road is 8 m wide, leaving
// an interior island of roughly 4.5 m radius. Keep a generous clear asphalt margin.
function registerStreetProp(mesh){
 mesh.geometry.computeBoundingSphere();mesh.updateMatrix();
 mesh.userData.bounds=mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrix);
 renderBlocks.push(mesh)
}
const petitBoisCenter=[-710.3,330.5],petitBoisY=groundY(...petitBoisCenter);
const petitBoisDiscR=3.72,petitBoisBedR=2.55;
const petitBoisPaving=new T.Mesh(new T.CircleGeometry(petitBoisDiscR,56),new T.MeshStandardMaterial({color:0xd0c9ba,roughness:.9,side:T.DoubleSide}));
petitBoisPaving.rotation.x=-pi/2;petitBoisPaving.position.set(petitBoisCenter[0],petitBoisY+.055,petitBoisCenter[1]);petitBoisPaving.receiveShadow=true;petitBoisPaving.name='Disque de pavés clairs du Petit-Bois';scene.add(petitBoisPaving);registerStreetProp(petitBoisPaving);
const petitBoisEdging=new T.Mesh(new T.TorusGeometry(petitBoisDiscR-.06,.075,7,56),new T.MeshStandardMaterial({color:0xb5ad9e,roughness:.92}));
petitBoisEdging.rotation.x=pi/2;petitBoisEdging.position.set(petitBoisCenter[0],petitBoisY+.13,petitBoisCenter[1]);petitBoisEdging.name='Bordure de pavés Petit-Bois';scene.add(petitBoisEdging);registerStreetProp(petitBoisEdging);
const petitBoisPlanting=new T.Mesh(new T.CircleGeometry(petitBoisBedR,48),new T.MeshStandardMaterial({color:0x62764b,roughness:1,side:T.DoubleSide}));
petitBoisPlanting.rotation.x=-pi/2;petitBoisPlanting.position.set(petitBoisCenter[0],petitBoisY+.105,petitBoisCenter[1]);petitBoisPlanting.receiveShadow=true;petitBoisPlanting.name='Massif central Petit-Bois';scene.add(petitBoisPlanting);registerStreetProp(petitBoisPlanting);

// Dense radial collision spokes make only the planted bed solid to the player.
if(typeof addVerge==='function')for(let i=0;i<56;i++){
 const a=tau*i/56,x=petitBoisCenter[0],z=petitBoisCenter[1],u=x+cos(a)*petitBoisBedR,v=z+sin(a)*petitBoisBedR;
 addVerge([x,petitBoisY+.1,z],[u,groundY(u,v)+.1,v],.22,.76)
}

const petitBoisShrubMat=[0x435d3e,0x506a43,0x60764a,0x73814d].map(color=>new T.MeshStandardMaterial({color,roughness:1}));
const petitBoisFlowerMat=[0xf0e5cf,0xe4bb62,0xc89ba6].map(color=>new T.MeshStandardMaterial({color,roughness:.86}));
const petitBoisShrubGeo=new T.IcosahedronGeometry(1,1),petitBoisBloomGeo=new T.SphereGeometry(.085,7,5);
function petitBoisPlant(x,z,r,h,mat){
 const m=new T.Mesh(petitBoisShrubGeo,mat);m.position.set(x,groundY(x,z)+h*.53,z);m.scale.set(r,h*.58,r*.9);m.rotation.set(.1,(x-z)*.14,.13);m.castShadow=true;m.receiveShadow=true;scene.add(m);registerStreetProp(m)
}
for(let i=0;i<20;i++){
 const a=tau*i/20,r=1.74+(i%3)*.18,x=petitBoisCenter[0]+cos(a)*r,z=petitBoisCenter[1]+sin(a)*r;
 petitBoisPlant(x,z,.38+(i%4)*.035,.55+(i%3)*.09,petitBoisShrubMat[i%petitBoisShrubMat.length])
}
for(let i=0;i<12;i++){
 const a=tau*(i+.5)/12,r=1.08+(i%2)*.2,x=petitBoisCenter[0]+cos(a)*r,z=petitBoisCenter[1]+sin(a)*r,y=groundY(x,z);
 const bloom=new T.Mesh(petitBoisBloomGeo,petitBoisFlowerMat[i%petitBoisFlowerMat.length]);bloom.position.set(x,y+.28,z);bloom.scale.set(1,.74,1);bloom.castShadow=true;scene.add(bloom);registerStreetProp(bloom)
}

// Original open cream-stone ribbon: a single rising and returning band with a visible void.
{
 const cx=petitBoisCenter[0],cz=petitBoisCenter[1],base=petitBoisY+.17;
 const curve=new T.CatmullRomCurve3([
  new T.Vector3(cx-1.02,base+.02,cz-.06),new T.Vector3(cx-.98,base+.42,cz+.02),
  new T.Vector3(cx-.72,base+.94,cz+.18),new T.Vector3(cx-.31,base+1.36,cz+.25),
  new T.Vector3(cx+.18,base+1.51,cz+.18),new T.Vector3(cx+.58,base+1.25,cz+.02),
  new T.Vector3(cx+.77,base+.77,cz-.13),new T.Vector3(cx+.59,base+.39,cz-.20),
  new T.Vector3(cx+.25,base+.22,cz-.14)
 ],false,'centripetal');
 const count=48,width=.34,thick=.13,verts=[],indices=[];
 for(let i=0;i<=count;i++){
  const t=i/count,p=curve.getPoint(t),tan=curve.getTangent(t),n=Math.hypot(tan.x,tan.y)||1,nx=-tan.y/n,ny=tan.x/n;
  verts.push(p.x+nx*width/2,p.y+ny*width/2,p.z-thick/2,p.x-nx*width/2,p.y-ny*width/2,p.z-thick/2,
             p.x+nx*width/2,p.y+ny*width/2,p.z+thick/2,p.x-nx*width/2,p.y-ny*width/2,p.z+thick/2)
 }
 for(let i=0;i<count;i++){
  const a=i*4,b=a+4;indices.push(a,b,b+1,a,b+1,a+1,a+2,a+3,b+3,a+2,b+3,b+2,a,a+2,b+2,a,b+2,b,b+1,b+3,a+3,b+1,a+3,a+1)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 const ribbon=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xe1d8c9,roughness:.82,metalness:0,side:T.DoubleSide}));ribbon.name='Ruban de pierre ajouré Petit-Bois';ribbon.castShadow=true;ribbon.receiveShadow=true;scene.add(ribbon);registerStreetProp(ribbon);
 const plinth=new T.Mesh(new T.CylinderGeometry(.48,.52,.18,16),new T.MeshStandardMaterial({color:0xc7bdad,roughness:.9}));
 plinth.position.set(cx,petitBoisY+.18,cz);plinth.castShadow=true;plinth.receiveShadow=true;plinth.name='Socle de pierre Petit-Bois';scene.add(plinth);registerStreetProp(plinth)
}
